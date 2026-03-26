import { IsString, IsNotEmpty, IsISO8601 } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsISO8601() // Validates that the string is a valid ISO 8601 date "2023-10-27T10:00:00Z"
  start: string;

  @IsISO8601() // Validates that the string is a valid ISO 8601 date "2023-10-27T10:00:00Z"
  end: string;
}