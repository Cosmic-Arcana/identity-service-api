import { CommandHandler } from "@nestjs/cqrs";
import { UserCommandsSegregation } from "./user-commands";
import { UserRepository } from "src/users/repositories/user.repository";

@CommandHandler(UserCommandsSegregation.registerUserCommand())
export class RegisterUserCommandHandler {
    constructor(
        private readonly userRepository: UserRepository
    )

    execute(){
        // hash, dtbase etc 
    }

}