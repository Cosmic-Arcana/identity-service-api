import { Body, Controller, Delete, Post } from '@nestjs/common';
import { AccountScope, CurrentUser, Public, RequireScopes } from '@cosmic-arcana/sdk';
import { RegisterUserDto } from './dto/register-user.dto';
import { CommandBus } from '@nestjs/cqrs';


@Controller()
export class AccountController {
  
  constructor(
    private readonly accountCommandBus: CommandBus
  ){}

  @Post('register')
  @Public()
  register(
    @Body() dto: RegisterDto
  ) {
    this.accountCommandBus.execute(new RegisterUserCommand(dto.email, dto.password));
  }

  @Delete('account')
  @RequireScopes([AccountScope.DELETE])
  delete(@CurrentUser() userId: string) {}
}
