import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNumber, IsNotEmpty, IsString, IsOptional } from "class-validator";

export class CreateSiteDto {
    @ApiProperty({ example: 'My Site' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'https://www.example.com' })
    @IsString()
    @IsNotEmpty()
    url: string;

    @ApiProperty({ example: 3 })
    @IsNumber()
    @IsNotEmpty()
    depth: number;

    @ApiProperty({ example: 7 })
    @IsNumber()
    @IsNotEmpty()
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

    @ApiProperty({ example: '64b8f0c2e4b0f1a2c3d4e5f6' })
    @IsString()
    @IsNotEmpty()
    accountId: string;

}
