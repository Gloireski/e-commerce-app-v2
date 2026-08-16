// src/reviews/dto/create-review.dto.ts
import { 
  IsNumber,
  IsString,
  IsUUID,
  Min,
  Max,
} from "class-validator";

export class CreateReviewDto {
@IsString({
  message: 'productId must be a string',
})
@IsUUID('all',
  { message: 'productId must be a valid UUID'}
)
productId!: string;

@IsNumber()
@Min(1)
@Max(5)
rating!: number;

@IsString({
  message: 'comment must be a string',
})
comment!: string;
}
