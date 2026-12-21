import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Min } from "class-validator";

export class CreateSiteDto {
    @ApiProperty({ example: 'My Site' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'https://www.example.com' })
    @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
    url: string;

    @ApiProperty({ example: 3 })
    @IsInt()
    @Min(1)
    depth: number;

    @ApiProperty({ example: 7 })
    @IsInt()
    @Min(1)
    frequency: number;

    @ApiProperty({ example: 'function extractData() { /* ... */ }' })
    @IsString()
    @IsNotEmpty()
    extractionScript: string;

    @ApiProperty({ example: 'function resolvePage() { /* ... */ }', required: false })
    @IsString()
    @IsOptional()
    pageResolverScript?: string;

    @ApiProperty({ example: true })
    @IsBoolean()
    active:boolean;
}
