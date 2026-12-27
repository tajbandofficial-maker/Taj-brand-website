import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

import { Flag, OptionalId, OptionalText, RequiredText, Slug } from "../../common/dto/validators.js";

export class CreateBlogPostDto {
  @Slug() slug!: string;
  @RequiredText(160) title!: string;
  @RequiredText(400) excerpt!: string;

  @ApiProperty({ description: "Markdown-style text: ## headings, - lists, **bold**, [links](…)" })
  @IsString()
  @MinLength(1)
  @MaxLength(100_000)
  body!: string;

  @OptionalId() coverImageId?: string | null;
  @OptionalText(120) author?: string | null;

  @ApiPropertyOptional({ example: "2026-12-24", description: "Date shown on the post" })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;

  @OptionalText(70) seoTitle?: string | null;
  @OptionalText(170) seoDescription?: string | null;
  @Flag() published?: boolean;
}

export class UpdateBlogPostDto extends PartialType(CreateBlogPostDto) {}
