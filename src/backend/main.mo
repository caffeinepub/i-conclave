import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import Migration "migration";

// Specify migration function via the with-clause
(with migration = Migration.run)
actor {
  // Access Control & Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Approval State
  let approvalState = UserApproval.initState(accessControlState);

  // Pending Host Recovery Requests
  let pendingHostRecovery = Map.empty<Principal, Time.Time>();

  // Helper function to check if any admin exists
  private func hasActiveAdmin() : Bool {
    // Check if there's at least one user with admin role
    // This would need to iterate through all known principals
    // Since we don't have direct access to all principals in accessControlState,
    // we'll use a different approach: try to detect if the system is initialized
    // by checking if the anonymous principal is NOT an admin (system is initialized)
    // This is a limitation of the provided AccessControl module interface

    // For a proper implementation, we need to track if any admin exists
    // We'll maintain this state separately
    switch (lastKnownAdmin) {
      case (null) { false };
      case (?admin) {
        // Verify the admin still has admin permissions
        AccessControl.isAdmin(accessControlState, admin);
      };
    };
  };

  // Track the last known admin to detect if system has an active admin
  var lastKnownAdmin : ?Principal = null;

  // Override the initialize function to track admin
  public shared ({ caller }) func initialize() : async () {
    AccessControl.initialize(accessControlState, caller, "", "");
    lastKnownAdmin := ?caller;
  };

  // Override assignRole to track admin changes
  public shared ({ caller }) func assignRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
    switch (role) {
      case (#admin) { lastKnownAdmin := ?user };
      case (_) {};
    };
  };

  // Approval Functions
  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(approvalState);
  };

  // Host Recovery Mechanism
  // Safe recovery: only works when NO admin exists, preventing privilege escalation
  public shared ({ caller }) func recoverHost() : async () {
    // Prevent current admins from using recovery
    if (AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Already admin: Recovery not needed");
    };

    // Critical security check: only allow recovery if NO admin exists
    if (hasActiveAdmin()) {
      Runtime.trap("Unauthorized: Cannot recover host while an active admin exists. This prevents privilege escalation.");
    };

    // Safe to recover: no admin exists, make caller the new admin
    AccessControl.initialize(accessControlState, caller, "", "");
    lastKnownAdmin := ?caller;
  };

  // Query to check if host recovery is available (for UI purposes)
  public query ({ caller }) func canRecoverHost() : async Bool {
    not (AccessControl.hasPermission(accessControlState, caller, #admin)) and not hasActiveAdmin();
  };

  // User Profiles
  public type MemberProfile = {
    name : Text;
    bio : Text;
    email : ?Text;
  };

  let memberProfiles = Map.empty<Principal, MemberProfile>();
  let emailToPrincipal = Map.empty<Text, Principal>();

  public query ({ caller }) func getCallerMemberProfile() : async ?MemberProfile {
    // Users can view their own profile regardless of approval status
    memberProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerMemberProfile(profile : MemberProfile) : async () {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only approved members can save profiles");
    };

    // Remove old email mapping if it exists
    switch (memberProfiles.get(caller)) {
      case (null) {};
      case (?oldProfile) {
        switch (oldProfile.email) {
          case (null) {};
          case (?oldEmail) {
            emailToPrincipal.remove(oldEmail);
          };
        };
      };
    };

    // Handle email-Principal mapping
    switch (profile.email) {
      case (null) {};
      case (?email) {
        emailToPrincipal.add(email, caller);
      };
    };

    memberProfiles.add(caller, profile);
  };

  public query ({ caller }) func getMemberProfile(user : Principal) : async ?MemberProfile {
    // All users including guests can view profiles
    memberProfiles.get(user);
  };

  public query ({ caller }) func findMemberByEmail(email : Text) : async ?Principal {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    emailToPrincipal.get(email);
  };

  // Ideas
  public type Status = {
    #notStarted;
    #inProgress;
    #blocked;
    #done;
  };

  public type Comment = {
    author : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public type Idea = {
    id : Nat;
    title : Text;
    description : Text;
    tags : ?[Text];
    author : Principal;
    timestamp : Time.Time;
    status : Status;
    progress : Nat;
  };

  let ideas = Map.empty<Nat, Idea>();
  let ideaComments = Map.empty<Nat, List.List<Comment>>();
  var idCounter = 0;

  public shared ({ caller }) func createIdea(title : Text, description : Text, tags : ?[Text]) : async Nat {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only approved members can create ideas");
    };

    let id = idCounter;
    idCounter += 1;

    let newIdea : Idea = {
      id;
      title;
      description;
      tags;
      author = caller;
      timestamp = Time.now();
      status = #notStarted;
      progress = 0;
    };

    ideas.add(id, newIdea);
    ideaComments.add(id, List.empty<Comment>());
    id;
  };

  public shared ({ caller }) func addComment(ideaId : Nat, content : Text) : async () {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only approved members can add comments");
    };

    switch (ideas.get(ideaId)) {
      case (null) { Runtime.trap("Idea not found") };
      case (?idea) {
        let newComment : Comment = {
          author = caller;
          content;
          timestamp = Time.now();
        };

        let currentComments = switch (ideaComments.get(ideaId)) {
          case (null) { List.empty<Comment>() };
          case (?comments) { comments };
        };

        currentComments.add(newComment);
        ideaComments.add(ideaId, currentComments);
      };
    };
  };

  public shared ({ caller }) func updateProgress(ideaId : Nat, status : Status, progress : Nat) : async () {
    if (not (UserApproval.isApproved(approvalState, caller) or AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only approved members can update progress");
    };

    if (progress > 100) {
      Runtime.trap("Progress must be between 0 and 100");
    };

    switch (ideas.get(ideaId)) {
      case (null) { Runtime.trap("Idea not found") };
      case (?idea) {
        let updatedIdea : Idea = {
          id = idea.id;
          title = idea.title;
          description = idea.description;
          tags = idea.tags;
          author = idea.author;
          timestamp = idea.timestamp;
          status;
          progress;
        };
        ideas.add(ideaId, updatedIdea);
      };
    };
  };

  public query ({ caller }) func getIdea(ideaId : Nat) : async ?Idea {
    // All users including guests can view ideas
    ideas.get(ideaId);
  };

  public query ({ caller }) func getAllIdeas() : async [Idea] {
    // All users including guests can view ideas
    ideas.values().toArray();
  };

  public query ({ caller }) func getComments(ideaId : Nat) : async [Comment] {
    // All users including guests can view comments
    switch (ideaComments.get(ideaId)) {
      case (null) { [] };
      case (?commentsList) {
        commentsList.toArray();
      };
    };
  };

  public query ({ caller }) func getMemberIdeas(member : Principal) : async [Idea] {
    // All users including guests can view member's ideas
    ideas.values().toArray().filter(func(idea) { idea.author == member });
  };

  public shared ({ caller }) func grantAdminByEmail(email : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    switch (emailToPrincipal.get(email)) {
      case (null) { Runtime.trap("User not found for the given email") };
      case (?principal) {
        AccessControl.assignRole(accessControlState, caller, principal, #admin);
        lastKnownAdmin := ?principal;
      };
    };
  };
};
