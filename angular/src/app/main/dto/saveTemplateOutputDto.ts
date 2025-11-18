import { CreateOrUpdateMemberGroupItemTamplate } from "@shared/service-proxies/service-proxies";

export class SaveTemplateOutputDto {
    templateName: string;
    view: number;
    permissionReadWrite?: number;
    itemsList: Array<CreateOrUpdateMemberGroupItemTamplate>;

    constructor(data?: SaveTemplateOutputDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }
}
