import { Injectable, NotFoundException } from "@nestjs/common";

import { linkOne } from "../../common/prisma-relations.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { CacheInvalidationService } from "../cache-invalidation/cache-invalidation.service.js";
import type { CreateBlogPostDto, UpdateBlogPostDto } from "./blog.dto.js";

const include = { coverImage: true } as const;
const toDate = (d: string | undefined) => (d === undefined ? undefined : new Date(d));

/** Admin → Blog. Posts are listed newest first (by the date shown on the post). */
@Injectable()
export class BlogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheInvalidationService,
  ) {}

  list() {
    return this.prisma.blogPost.findMany({
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      include,
    });
  }

  async get(id: string) {
    const p = await this.prisma.blogPost.findUnique({ where: { id }, include });
    if (!p) throw new NotFoundException("Blog post not found");
    return p;
  }

  async create({ coverImageId, publishedAt, ...data }: CreateBlogPostDto) {
    const p = await this.prisma.blogPost.create({
      data: {
        ...data,
        publishedAt: toDate(publishedAt),
        coverImage: linkOne(coverImageId, "create"),
      },
      include,
    });
    this.cache.invalidate({ entity: "post", slugs: [p.slug] });
    return p;
  }

  async update(id: string, { coverImageId, publishedAt, ...data }: UpdateBlogPostDto) {
    const before = await this.get(id);
    const p = await this.prisma.blogPost.update({
      where: { id },
      data: {
        ...data,
        publishedAt: toDate(publishedAt),
        coverImage: linkOne(coverImageId, "update"),
      },
      include,
    });
    // Old + new slug so a renamed post refreshes both addresses.
    this.cache.invalidate({ entity: "post", slugs: [before.slug, p.slug] });
    return p;
  }

  async remove(id: string) {
    const p = await this.prisma.blogPost.delete({ where: { id } });
    this.cache.invalidate({ entity: "post", slugs: [p.slug] });
    return { id };
  }
}
