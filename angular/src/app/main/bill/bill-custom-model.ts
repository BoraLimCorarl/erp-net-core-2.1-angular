import {
    BillItemDetailOutput,
    PurchaseOrderItemSummaryOut,
    ItemSummaryOutput,
    TaxSummaryOutput,
    ChartAccountSummaryOutput,
    LotSummaryOutput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';

export class ItemListDetailCustom extends BillItemDetailOutput {
    remain: number;
    originalQty: number;
    orginalQtyFromPurchase: number;
    itemName: string;
    orderNumber: string;
    subitemQty: number;
    init(data?: any) {
        if (data) {
            super.init(data);
            this.creationTime = data["creationTime"] ? moment(data["creationTime"].toString()) : <any>undefined;
            this.id = data["id"];
            this.orderNumber = data["orderNumber"];
            this.itemName = data["itemName"];
            this.orginalQtyFromPurchase = data["orginalQtyFromPurchase"];
            this.originalQty = data["originalQty"];
            this.orderItemId = data["orderItemId"];
            this.purchaseOrderId = data["purchaseOrderId"];
            this.purchaseOrderItem = data["purchaseOrderItem"] ? PurchaseOrderItemSummaryOut.fromJS(data["purchaseOrderItem"]) : <any>undefined;
            this.isItemReceipt = data["isItemReceipt"];
            this.itemId = data["itemId"];
            this.item = data["item"] ? ItemSummaryOutput.fromJS(data["item"]) : <any>undefined;
            this.description = data["description"];
            this.taxId = data["taxId"];
            this.tax = data["tax"] ? TaxSummaryOutput.fromJS(data["tax"]) : <any>undefined;
            this.qty = data["qty"];
            this.unitCost = data["unitCost"];
            this.discountRate = data["discountRate"];
            this.total = data["total"];
            this.remain = data['remain'];
            this.inventoryAccountId = data["inventoryAccountId"];
            this.inventoryAccount = data["inventoryAccount"] ? ChartAccountSummaryOutput.fromJS(data["inventoryAccount"]) : <any>undefined;
            this.itemReceiptId = data["itemReceiptId"];
            this.lotId = data["lotId"];
            this.lotDetail = data["lotDetail"] ? LotSummaryOutput.fromJS(data["lotDetail"]) : <any>undefined;
            this.multiCurrencyTotal = data["multiCurrencyTotal"];
            this.multiCurrencyUnitCost = data["multiCurrencyUnitCost"];
            this.displayInventoryAccount = data["displayInventoryAccount"];
            this.key = data["key"];
            this.parentId = data["parentId"];
            this.display = data["display"];
        }
    }

    static fromJS(data: any): ItemListDetailCustom {
        let result = new ItemListDetailCustom();
        result.init(data);
        return result;
    }
}
