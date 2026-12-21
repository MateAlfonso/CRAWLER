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

    @ApiProperty({ example: 24, description: 'Cada cuántas horas se re-visita' })
    @IsInt()
    @Min(1)
    frequency: number;

    @ApiProperty({ example: "function extract(request, response) { const $ = cheerio.load(response.body); return [{ name: $('title').text(), url: request.url }]; }" })
    @IsString()
    @IsNotEmpty()
    extractionScript: string;

    @ApiProperty({ example: "function pageResolver(request, response) { const $ = cheerio.load(response.body); return $('a[href]').map(function () { return this.href; }).get(); }", required: false })
    @IsString()
    @IsOptional()
    pageResolverScript?: string;

    @ApiProperty({ example: true })
    @IsBoolean()
    active:boolean;
}
