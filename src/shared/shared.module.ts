import { Global, Module } from '@nestjs/common';
import { ResponseHelper } from './helpers/response.helper';
import { HashingHelper } from './helpers/hashing-helper';

@Global()
@Module({
  providers: [ResponseHelper, HashingHelper],
  exports: [ResponseHelper, HashingHelper],
})
export class SharedModule {}
