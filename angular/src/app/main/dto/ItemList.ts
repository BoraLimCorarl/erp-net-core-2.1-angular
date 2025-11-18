
import {
    SaleOrderItemSummaryOut, ItemIssueItemDetailOutput, ItemSummaryOutput,
    ChartAccountSummaryOutput, InvoiceSummaryOutput, TaxSummaryOutput, LotSummaryOutput, BatchNoItemOutput
} from '@shared/service-proxies/service-proxies';

export class ItemListDetailCustomDto extends ItemIssueItemDetailOutput{

    constructor() {
        super()
    }
    taxId: number;
    tax: TaxSummaryOutput;
    remain: number;
    originalQty: number;
    qtyOnHand: number;
    vendorCreditItemId: string;
    itemReceiptItemId: string;
    transferNo: string;
    transferItemId: string;
    useBatchNo!: boolean | undefined;
    autoBatchNo!: boolean | undefined;
    itemBatchNos!: BatchNoItemOutput[] | undefined;
    init(data?: any) {
        if (data) {
            super.init(data);       
            this.id = data["id"];
            this.transferItemId = data["transferItemId"];
            this.transferNo = data["transferNo"];
            this.originalQty = data["originalQty"];
            this.vendorCreditItemId = data["vendorCreditItemId"];
            this.itemReceiptItemId = data["itemReceiptItemId"];
            this.qtyOnHand = data["qtyOnHand"];
            this.taxId = data["taxId"];
            this.tax = data["tax"] ? TaxSummaryOutput.fromJS(data["tax"]) : <any>undefined;
            this.remain = data["remain"];
            this.saleOrderNumber = data["saleOrderNumber"];
            this.saleOrderItemId = data["saleOrderItemId"];
            this.saleOrderItem = data["saleOrderItem"] ? SaleOrderItemSummaryOut.fromJS(data["saleOrderItem"]) : <any>undefined;
            this.saleOrderId = data["saleOrderId"];
            this.itemId = data["itemId"];
            this.item = data["item"] ? ItemSummaryOutput.fromJS(data["item"]) : <any>undefined;
            this.description = data["description"];
            this.qty = data["qty"];
            this.unitCost = data["unitCost"];
            this.averageCost = data["averageCost"];
            this.discountRate = data["discountRate"];
            this.total = data["total"];
            this.inventoryAccountId = data["inventoryAccountId"];
            this.inventoryAccount = data["inventoryAccount"] ? ChartAccountSummaryOutput.fromJS(data["inventoryAccount"]) : <any>undefined;
            this.invoiceItemId = data["invoiceItemId"];
            this.invoiceItem = data["invoiceItem"] ? InvoiceSummaryOutput.fromJS(data["billItem"]) : <any>undefined;
            this.purchaseAccountId = data["purchaseAccountId"];
            this.purchaseAccount = data["purchaseAccount"] ? ChartAccountSummaryOutput.fromJS(data["purchaseAccount"]) : <any>undefined;
            this.toLotId = data["toLotId"];
            this.toLotDetail = data["toLotDetail"] ? LotSummaryOutput.fromJS(data["toLotDetail"]) : <any>undefined;
            this.fromLotId = data["fromLotId"];
            this.fromLotDetail = data["fromLotDetail"] ? LotSummaryOutput.fromJS(data["fromLotDetail"]) : <any>undefined;
            this.itemBatchNos = data["itemBatchNos"];
            this.autoBatchNo = data["autoBatchNo"];
            this.useBatchNo = data["useBatchNo"];
           
        }
    }

    static fromJS(data: any): ItemListDetailCustomDto {
        let result = new ItemListDetailCustomDto();
        result.init(data);
        return result;
    }
}
