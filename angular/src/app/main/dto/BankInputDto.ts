import { GetListItemIssueInput } from '@shared/service-proxies/service-proxies';
import { InventoryTransactionInputDto } from '@app/main/dto/inventoryInputDto';

export class BankTransactionInputDto extends InventoryTransactionInputDto{

    constructor() {
        super()
    }
    type: number;
    locations: any;
    init(data?: any) {
        if (data) {
            if (data) {
                this.type = data["type"];
                this.locations = data["locations"];
            }
        }
    }

    static fromJS(data: any): BankTransactionInputDto {
        let result = new BankTransactionInputDto();
        result.init(data);
        return result;
    }
}
