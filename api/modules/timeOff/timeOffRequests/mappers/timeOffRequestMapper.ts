import type { TimeOffRequestDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import type { TimeOffRequest } from "@/models/timeOff";

export class TimeOffRequestMapper {
  public mapTimeOffRequestDTO(dto: TimeOffRequestDTO): TimeOffRequest {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
    };
  }

  public mapTimeOffRequestDTOs(dtos: TimeOffRequestDTO[]): TimeOffRequest[] {
    return dtos.map((dto) => this.mapTimeOffRequestDTO(dto));
  }
}

export const timeOffRequestMapper = new TimeOffRequestMapper();