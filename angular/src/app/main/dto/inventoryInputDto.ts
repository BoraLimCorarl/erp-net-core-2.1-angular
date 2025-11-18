import { GetListItemIssueInput, GetListPropertyFilter } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';

export class InventoryTransactionInputDto extends GetListItemIssueInput{

    constructor() {
        super()
    }
    type: number;
    locations: any;
    properties : any[];
    init(data?: any) {
        if (data) {
            if (data) {
                this.locations = data["locations"];
                this.type = data["type"];
               // this.properties = data["properties"];
            }
        }
    }

    static fromJS(data: any): InventoryTransactionInputDto {
        let result = new InventoryTransactionInputDto();
        result.init(data);
        return result;
    }
}



export class InventoryInputFilter {
    fromDate: moment.Moment;
    toDate: moment.Moment;
    locations: Array<number>;
    inventoryAccounts: Array<string>;
    filter: string;
    sorting: string;
    maxResultCount: number;
    skipCount: number;
}
