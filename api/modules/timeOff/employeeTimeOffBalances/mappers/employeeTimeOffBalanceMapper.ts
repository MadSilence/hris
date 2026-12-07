import type { EmployeeTimeOffBalanceDTO } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import type { EmployeeTimeOffBalance } from "@/models/timeOff";

export class EmployeeTimeOffBalanceMapper {
  public mapEmployeeTimeOffBalanceDTO(
    dto: EmployeeTimeOffBalanceDTO
  ): EmployeeTimeOffBalance {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      periodEnd: dto.periodEnd ?? null,
    };
  }

  public mapEmployeeTimeOffBalanceDTOs(
    dtos: EmployeeTimeOffBalanceDTO[]
  ): EmployeeTimeOffBalance[] {
    return dtos.map((dto) => this.mapEmployeeTimeOffBalanceDTO(dto));
  }
}

export const employeeTimeOffBalanceMapper = new EmployeeTimeOffBalanceMapper();
