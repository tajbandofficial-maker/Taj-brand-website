import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";

import { AdminApi } from "../../common/admin.decorator.js";
import { CreateBlogPostDto, UpdateBlogPostDto } from "./blog.dto.js";
import { BlogService } from "./blog.service.js";

@AdminApi("blog")
@Controller("admin/posts")
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Get() list() {
    return this.blog.list();
  }
  @Get(":id") get(@Param("id") id: string) {
    return this.blog.get(id);
  }
  @Post() create(@Body() dto: CreateBlogPostDto) {
    return this.blog.create(dto);
  }
  @Patch(":id") update(@Param("id") id: string, @Body() dto: UpdateBlogPostDto) {
    return this.blog.update(id, dto);
  }
  @Delete(":id") remove(@Param("id") id: string) {
    return this.blog.remove(id);
  }
}
