import { ApiProperty } from "@nestjs/swagger";
import { Expose, plainToInstance } from "class-transformer";
import { IsString } from "class-validator";
import { UserEntity } from "../entities/user.entity.js";

export class UserDto {
    @ApiProperty({
        description: 'Идентификатор пользователяя',
        required:true,
        type: String,
    })
    @Expose()
    @IsString()
    userId: string;

    @ApiProperty({
        description: 'Логин пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    login: string;

     @ApiProperty({
        description: 'Логин пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    password: string;

     @ApiProperty({
        description: 'Телефон пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    phone: string;

     @ApiProperty({
        description: 'Имя пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    firstName: string;

     @ApiProperty({
        description: 'Фамилия пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    lastName: string;

     @ApiProperty({
        description: 'Отчество пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    middleName: string;

     @ApiProperty({
        description: 'Email пользователя',
        required: true,
        type: String,
    })
    @Expose()
    @IsString()
    email: string;

    @ApiProperty({
    description: 'Баланс пользователя',
    type: String,
    })
    @IsString()
    @Expose()
    balance!: string;

    constructor(entity: Partial<UserEntity>){
        return plainToInstance(UserDto, entity, {excludeExtraneousValues:true})
    }
}
