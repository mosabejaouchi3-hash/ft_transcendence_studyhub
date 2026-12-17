import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post
} from "@nestjs/common";
import { CategoriesService } from "./categories.service.js";
import { CreateCategoryDto } from "./dto/create-category.dto.js";
import { UpdateCategoryDto } from "./dto/update-category.dto.js";
import { User } from "../auth/decorator/user.decorator.js";


@Controller("categories")
export class CategoriesController{

    constructor(private readonly categoryService: CategoriesService){

    }

    @Get(":id")
    getCategory(
        @Param("id", ParseIntPipe) id: number,
        @User("id") userId: string
    ){
        return this.categoryService.getCategoryById(id, userId);
    }

    @Get()
    getCategories(
        @User("id") userId: string
    ){
        return this.categoryService.getCategories(userId);
    }

    @Post()
    createCategories(
        @Body() body: CreateCategoryDto,
        @User("id") userId: string
    ){
        return this.categoryService.createCategory(body, userId);
    }

    @Patch(":id")
    updateCategory(
        @Param("id", ParseIntPipe) id: number,
        @Body() body: UpdateCategoryDto,
        @User("id") userId: string
    ){
        return this.categoryService.updateCategoryBy(id, body, userId);
    }

    @Delete(":id")
    deleteCategory(
        @Param("id", ParseIntPipe) id: number,
        @User("id") userId: string
    ){
        return this.categoryService.deleteCategoryBy(id, userId);
    }
}