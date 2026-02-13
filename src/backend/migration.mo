import Map "mo:core/Map";
import Principal "mo:core/Principal";

module {
  type OldMemberProfile = {
    name : Text;
    bio : Text;
  };

  type OldActor = {
    memberProfiles : Map.Map<Principal, OldMemberProfile>;
  };

  type NewMemberProfile = {
    name : Text;
    bio : Text;
    email : ?Text;
  };

  type NewActor = {
    memberProfiles : Map.Map<Principal, NewMemberProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let newMemberProfiles = old.memberProfiles.map<Principal, OldMemberProfile, NewMemberProfile>(
      func(_principal, oldProfile) {
        { oldProfile with email = null };
      }
    );
    {
      memberProfiles = newMemberProfiles;
    };
  };
};
