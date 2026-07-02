import { Repository } from 'typeorm';
import { User } from '../../entities';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class UsersService {
    private users;
    constructor(users: Repository<User>);
    findById(id: string): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    updateProfile(id: string, dto: UpdateProfileDto): Promise<User>;
    publicProfile(id: string): Promise<{
        id: string;
        fullName: string;
        displayName: string;
        orcid: string;
        institution: string;
        bio: string;
        avatarUrl: string;
        createdAt: Date;
    }>;
    listPublic(): Promise<{
        total: number;
        items: {
            id: string;
            fullName: string;
            displayName: string;
            institution: string;
            avatarUrl: string;
        }[];
    }>;
}
