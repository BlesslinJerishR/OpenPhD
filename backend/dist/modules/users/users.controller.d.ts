import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from '../../entities';
export declare class UsersController {
    private users;
    constructor(users: UsersService);
    me(user: User): Promise<{
        id: string;
        fullName: string;
        displayName: string;
        orcid: string;
        institution: string;
        bio: string;
        avatarUrl: string;
        createdAt: Date;
    }>;
    updateMe(user: User, dto: UpdateProfileDto): Promise<User>;
    profile(id: string): Promise<{
        id: string;
        fullName: string;
        displayName: string;
        orcid: string;
        institution: string;
        bio: string;
        avatarUrl: string;
        createdAt: Date;
    }>;
}
