export declare class QueryPapersDto {
    page?: number;
    limit?: number;
    q?: string;
    field?: string;
    author?: string;
    sort?: 'newest' | 'oldest' | 'featured' | 'cited' | 'downloaded';
}
