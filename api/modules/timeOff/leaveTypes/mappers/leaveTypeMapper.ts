import type { LeaveTypeDTO } from "@/api/modules/timeOff/leaveTypes/dto";
import { LeaveType } from "@/models/timeOff";

export class LeaveTypeMapper {
  public mapLeaveTypeDTO(dto: LeaveTypeDTO): LeaveType {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,





    };
  }

  public mapLeaveTypeDTOs(dtos: LeaveTypeDTO[]): LeaveType[] {
    return dtos.map((dto) => this.mapLeaveTypeDTO(dto));
  }
}

export const leaveTypeMapper = new LeaveTypeMapper();
