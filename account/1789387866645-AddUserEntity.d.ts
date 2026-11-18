import { MigrationInterface, QueryRunner } from "typeorm";
export declare class AddUserEntity1789387866645 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
