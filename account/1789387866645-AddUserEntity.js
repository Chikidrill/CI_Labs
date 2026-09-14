export class AddUserEntity1789387866645 {
    name = 'AddUserEntity1789387866645';
    async up(queryRunner) {
        await queryRunner.query(`CREATE TABLE "user," ("user_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying(20) NOT NULL, "login" character varying(20) NOT NULL, "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "passwordHash" character varying NOT NULL, "passwordSalt" character varying NOT NULL, CONSTRAINT "PK_cb68c056e01156d5dbdf65d2aab" PRIMARY KEY ("user_id")); COMMENT ON COLUMN "user,"."user_id" IS 'Идентификатор пользователя'; COMMENT ON COLUMN "user,"."phone" IS 'Номер телефона пользователя'; COMMENT ON COLUMN "user,"."login" IS 'Логин пользователя'; COMMENT ON COLUMN "user,"."firstName" IS 'Имя'; COMMENT ON COLUMN "user,"."lastName" IS 'Фамилия'; COMMENT ON COLUMN "user,"."passwordHash" IS 'Хэш пароля'; COMMENT ON COLUMN "user,"."passwordSalt" IS 'Соль пароля'`);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP TABLE "user,"`);
    }
}
//# sourceMappingURL=1789387866645-AddUserEntity.js.map