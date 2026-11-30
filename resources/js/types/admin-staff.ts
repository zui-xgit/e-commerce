export interface StaffMember {
    uuid: string;
    name: string;
    email: string;
    joinedAt: string;
    roles: string[];
    permissions: string[];
}

export interface StaffMemberPageProps {
    staffMembers: {
        data: StaffMember[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    count: number;
    availableRoles: string[];
    availablePermissions: string[];
}

export interface StaffMemberShowProps {
    staffMember: StaffMember;
    availableRoles: string[];
    availablePermissions: string[];
}
