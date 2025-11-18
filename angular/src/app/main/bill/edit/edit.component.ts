import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    PurchaseOrderServiceProxy, BillServiceProxy, CAddress as Address, PurchaserOrderSummaryOutput, UpdateBillInputStatus, ChartAccountSummaryOutput,
     BillDetailOutput, GetPurchaseOrderListInput, UpdateBillInputReceiveFrom, PurchaseOrderItemSummaryOut,
    ItemReceiptServiceProxy, GetListItemReceiptInput, ItemReceiptSummaryOutput, CreateOrUpdateBillItemInput, 
    MultiCurrencyDetailOutput, ItemIdsListInput, ItemServiceProxy, ChartAccountDetailOutput, UpdateBillInput, BillItemDetailOutput, VendorSummaryDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, PurchaseOrderItemFroBillDto, GetSubitemInput, BatchNoItemOutput, GenerateBatchNoInput, BatchNoServiceProxy, GetItemListInputFindFilterType, CreateOrUpdateExchangeInput, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { ViewOrderItemComponent } from '@app/main/item-receipt/view-order-popup/view-order-popup.component';
import { BillEditItemComponent } from './../edit-popup/bill-item-edit-popup.component';
import { ViewItemReceiptComponent } from './../view-receipt-popup/view-receipt-popup.component';
import { ActivatedRoute } from '@angular/router';
import { finalize, find } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditPurchaseOrderItemPopupComponent } from '../edit-purchase-order-item-popup/edit-purchase-order-item-popup.component';
import { ItemListDetailCustom } from '../bill-custom-model';
import { Guid } from '../../../../../node_modules/guid-typescript';
import { EditBillSubitemsPopupComponent } from '../edit-bill-subitems-popup/edit-bill-subitems-popup.component';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';
import { EditExchangeRateDialogComponent } from '../edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./../bill.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditQty);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canChooseAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.chooseAccounts);
    canItemReceipt: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canItemReceipt);
    canPO: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.CanPurchase);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.editExchangeRate);
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('billEditItem') editModal: BillEditItemComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewOrderItemComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('viewItemReceiptModal') viewItemReceiptModal: ViewItemReceiptComponent;
    status: string;    
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    isFilterItemType: boolean = false;
    disabledVendor: boolean;
    disabledItem: boolean;
    date: Date;
    dueDate: Date;
    eTa: Date;  
    loading: boolean;
    vendorId: Array<string>;
    locationId: number;
    classId: string = "";
    locationIds: any[] = [];
    multicurrencyIds: any;
    itemObj: any;
    lotObj: any;
    itemId: string;
    index: number;
    qty: number = 1;
    activeTap: number;
    itemReceiptInput: GetListItemReceiptInput;
    chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustom[];
    model: BillDetailOutput;
    modelEdit: UpdateBillInput;
    purchaseOrderInput: GetPurchaseOrderListInput;
    itemReceiptListItem: ItemReceiptSummaryOutput[];
    purchaseBalanceItemList: PurchaserOrderSummaryOutput[];
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    hide: boolean;  
    disableAutoConvert: boolean;
    itemReceiptDate: Date;
    vendorObj: VendorSummaryDetailOutput;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    lockDate : Date = new Date();
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    Iscurrency: boolean = false;
    isAutoSequence: boolean = false;
    lotId: string;
    requireReference: boolean;
    disableDisplayCombo: boolean;
    totalPO: number;
    oldMultiCurrencyId: number;
    totalItemReceipt: number;
    hideMultiCurrency: boolean;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    vendorName: string;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    constructor(
        injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _billService: BillServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _route: ActivatedRoute,
        private _lockService: LockServiceProxy,
        private _itemService: ItemServiceProxy,
        private _batchNoService: BatchNoServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditBill") + this.corarlApp);
    }

    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchange() {
        this.loadingOrder = true;
        this._exchangeService.getExchangeRate(moment(this.date), +this.multiCurrencyId, this.model.currencyId)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe((result) => {
                this.model.exchangeRate = result;

                this.calculateExchange();
            });
    }


    private calculateExchange() {

        if (!this.showExchangeRate) return;

        let rate = 1;
        if (this.model.exchangeRate) rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.bid : this.model.exchangeRate.ask;

        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {

            let unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * rate);
            i.unitCost = unitCost;

            let subTotal = this.trimRoundValue(i.qty * i.unitCost);
            let totaldiscount = this.trimRoundValue((subTotal * i.discountRate) / 100);

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue(i.total * taxRate);//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    validateExchangeRate(): boolean {
        if (this.showExchangeRate && (!this.model.exchangeRate || !this.model.exchangeRate.id)) {
            this.message.error(this.l("IsRequired", this.l("ExchangeRate")));

            return true;
        }

        return false;
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    qtyChange(billItem: ItemListDetailCustom) {
        this.updateSubitemsQty(billItem);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();

        if (!(billItem.useBatchNo || billItem.trackSerial || billItem.trackExpiration)) return;

        if (billItem.itemBatchNos && billItem.itemBatchNos.length == 1) {
            billItem.itemBatchNos[0].qty = billItem.qty;
        }
    }

    updateSubitemsQty(billItem: ItemListDetailCustom) {
        if (billItem.key) {
            this.itemList.filter(s => s.parentId == billItem.key).map(i => { i.qty = this.trimRoundValue(i.subitemQty * billItem.qty) });
        }
    }
    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    isHasAccountId: false,
                    locationId : this.locationId,
                    includeService: true,
                    isPurchasePrice: true,
                    vendorId: this.model.vendorId,
                    currencyId: this.IsMultiCurrency ? +this.multiCurrencyId : this.model.currencyId,
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any[]) => {
            if (result && result.length) {
                result.map(s => {
                   this.addItem(s);
                });
            }
        });
        
    }
    

    locationChange(params) {
        if (this.activeTap == 0) {

            //remove assembly items
            this.itemList = this.itemList.filter(s => !s.key && !s.parentId);

            this.locationIds = [params];
            this.model.vendorId = undefined;
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.lotId = null;
                itemInput.itemIds.push(x.itemId);
            });
            
            setTimeout(() => {
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                this.vendorCombo.filterVendor("");
            }, 10);
            this._itemService.checkItemExist(itemInput)
                .subscribe(x => {
                    let existItem = [];
                    x.forEach(x => {
                        var index = this.itemList.findIndex(t => t.itemId === x.id);
                        if (index >= 0) {
                            existItem.push(this.itemList[index]);
                        }
                    });
                    this.itemList = existItem;
                });
        }
    }

    ngOnInit() {
        this.model = new BillDetailOutput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.modelEdit = new UpdateBillInput();
        this.accountObj = new ChartAccountDetailOutput();
        this.itemReceiptListItem = Array<ItemReceiptSummaryOutput>();
        this.purchaseBalanceItemList = Array<PurchaserOrderSummaryOutput>();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.model.total = 0;
        this.vendorId = [];
        this.purchaseOrderInput = new GetPurchaseOrderListInput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.itemList = Array<ItemListDetailCustom>();
        this.getDetail();
        this.disableAutoConvert = this.appSession.tenant.autoPostBill;
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
         
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 4;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
       
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
        this.getLockTransaction(); 
    }

    get showBatchNo(): boolean {
        return (this.model.receiveFrom == 3 || this.model.convertToItemReceipt) && this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 3 ||
            this.appSession.tenant.billSetting == undefined ||
            this.appSession.tenant.billSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;      
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.clearanceAccountId &&
            this.model.vendorId && this.itemList.length > 0 && requireReference) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }    
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.billNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)){
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }
                else {
                    this.isValidate = false;
                }
            }
        }            
    }
   
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                    
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }
    lotSelectedChange(params) {
        this.lotObj = params.obj;
    }

    public getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._billService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.disableDisplayCombo = true;
            this.model = x;
            this.vendorName = x.vendor.vendorName;
            this.locationData = [
                new LocationCustomDto({
                    value: x.locationId,
                    label: x.location.locationName
                })
            ];
            this.oldMultiCurrencyId = x.multiCurrency.id;
            this.multicurrencyIds = [x.multiCurrency.id];
            this.locationCombo.addLocation(this.locationData);
            this.locationIds = x.locationId ? [x.locationId] : [];
            this.itemList = x.billItems.map(x => {
                let obj = ItemListDetailCustom.fromJS({
                    remain: x.purchaseOrderItem ? x.purchaseOrderItem.remain : 0,
                    originalQty: x.qty,
                    creationTime: x.creationTime,
                    id: x.id,
                    orderNumber: x.orderNumber,
                    orderItemId: x.orderItemId,
                    purchaseOrderId: x.purchaseOrderId,
                    purchaseOrderItem: x.purchaseOrderItem,
                    isItemReceipt: x.isItemReceipt,
                    itemId: x.itemId,
                    lotId: x.lotId,
                    lotDetail: x.lotDetail,
                    item: x.item,
                    description: x.description,
                    taxId: x.taxId,
                    tax: x.tax,
                    qty: x.qty,
                    unitCost: x.unitCost,
                    multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                    multiCurrencyTotal: x.multiCurrencyTotal,
                    discountRate: x.discountRate * 100,
                    total: x.total,
                    inventoryAccountId: x.inventoryAccountId,
                    inventoryAccount: x.inventoryAccount,
                    itemReceiptId: x.itemReceiptId,
                    itemName: x.item != null ? x.item.itemName : null,
                    orginalQtyFromPurchase: x.originalQtyFromPurchase + x.qty,
                    key: x.key,
                    parentId: x.parentId,
                    displayInventoryAccount: x.displayInventoryAccount,
                    display: x.display,
                    useBatchNo: x.useBatchNo,
                    autoBatchNo: x.autoBatchNo,
                    trackSerial: x.trackSerial,
                    trackExpiration: x.trackExpiration,
                    itemBatchNos: !x.itemBatchNos ? [] : !x.trackExpiration ? x.itemBatchNos :
                        x.itemBatchNos.map(m => {
                            if (m.expirationDate) m.expirationDate = moment(this.toLocalDate(m.expirationDate));
                            return m;
                        })
                });

                if (obj.parentId) {
                    let parent = this.model.billItems.find(f => f.key == obj.parentId);
                    if (parent) obj.subitemQty = this.trimRoundValue(obj.qty / parent.qty);
                }

                return obj;
            });
            if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                this.multiCurrencyId = String(x.multiCurrency.id);
                this.symbolMultiCurrrency = x.multiCurrency.code;
            }
            if (x.multiCurrency.code == this.currency) {
                this.Iscurrency = false;
                this.hideMultiCurrency = true;
            } else {
                this.Iscurrency = true;
            }

            this.date = this.toLocalDate(x.date);
            this.itemReceiptDate = this.toLocalDate(x.itemReceiptDate);
            this.dueDate = this.toLocalDate(x.dueDate);
            this.eTa = this.toLocalDate(x.eta);
            this.lockDate = this.toLocalDate(x.date);
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.locationId = x.locationId;
            this.classId = String(x.classId);
            this.vendorId.push(this.model.vendorId);
            this.status = x.statusCode == 1 ? this.l("Draft") : this.l("Publish");
            this.modelEdit.status = x.statusCode == 2 ? UpdateBillInputStatus._2 : UpdateBillInputStatus._1;
            this.chartOfAccountObj = {
                accountCode: x.clearanceAccount.accountCode,
                accountName: x.clearanceAccount.accountName,
                id: x.clearanceAccount.id,
                item: x.clearanceAccount
            };
            if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);

            //assign map vendor combo
            this.vendorObj = VendorSummaryDetailOutput.fromJS({
                accountId: x.vendor.accountId,
                id: x.vendorId,
                vendorCode: x.vendor.vendorCode,
                vendorName: x.vendor.vendorName,
                chartOfAccount: x.clearanceAccount
            });

            setTimeout(() => {
                this.vendorCombo.addItem(this.vendorObj);
            }, 10);



            let check = this.checkIfExist(x.billItems, "itemId", null);
            if (check.bool) {
                //this.staticTabs.tabs[1].active = true;
                this.activeTap = 1;
            } else {
                //this.staticTabs.tabs[0].active = true;
                this.activeTap = 0;
            }

            if (x.receiveFrom == 2) {
                this.disabledItem = true;
                this.disabledVendor = true;
                this.getPurchaseList();
            }
            if (x.receiveFrom == 3) {
                // this.disabledItem = true;
                this.disabledVendor = false;
                this.hide = true;
                this.getItemReceiveListHeader();
                this.isFilterItemType = true;
            }


        });
    }

    /*********************************************************
     * @param number: 0 for item infor, 1 for account info
     * @todo implement below 
     *********************************************************/
    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.activeTap = number;
                        this.model.billItems = [];
                        this.itemList = [];
                        this.model.subTotal = 0;
                        this.model.tax = 0;
                        this.model.total = 0;
                        this.model.receiveFrom = number > 0 ? 1 : this.model.receiveFrom;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
        }
    }


    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.itemList = [];
        this.hide = false;
        this.disabledVendor = false;
        //this.disabledItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }

    journalSelected($event) {
        this.status = $event;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }
    public addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: null,
            item: null,
            description: this.accountObj.description,
            taxId: this.accountObj.tax ? this.accountObj.tax.id : null,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,            
            discountRate: 0,
            total: 1,
            inventoryAccountId: this.accountObj.id,
            inventoryAccount: this.accountObj,
            itemReceiptId: null,
            //billItem: BillSummaryOutput
        });

        //let existing = this.checkIfExist(this.model.billItems, "inventoryAccountId", this.accountObj.id);
        //if (!existing.bool) {
        //    this.model.billItems.push(obj);
        //} else {
        //    this.model.billItems[existing.key].qty += obj.qty;
        //}
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }

    clearSelected() {
        this.oldMultiCurrencyId = null;
        this.disabledVendor = false;
        this.itemId = null;
        this.disabledItem = false;
        //this.vendorId = [];
        //this.model.vendorId = "";
        this.model.itemReceiptId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.hide = false;
    }

    public getTotalBalancePurcahseItem() {
        this.disabledItem = true;
        if (this.model.receiveFrom == 2) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 2;
                        this.itemList = [];
                        this.getPurchaseList();
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 2;
            this.itemList = [];
            this.getPurchaseList();
            this.clearSelected();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }
    public getPurchaseList(event?: LazyLoadEvent) {
        this.loading = true;
        this.purchaseOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.purchaseOrderInput.skipCount = this.purchaseOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);

        this._purchaseOrderService.getPurchaseOrders(
            this.vendorId,
            this.locationIds,
            this.multicurrencyIds,
            this.purchaseOrderInput.filter,
            this.purchaseOrderInput.sorting,
            this.purchaseOrderInput.maxResultCount,
            this.purchaseOrderInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.purchaseBalanceItemList = x.items;
            this.totalPO = x.totalCount;
        });
    }

    public getItemReceiptItem() {
        if (this.model.receiveFrom == 3) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 3;
                        this.itemList = [];
                        this.getItemReceiveListHeader();
                        this.clearSelected();
                        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                    }
                }
            );
        } else {
            this.model.receiveFrom = 3;
            this.itemList = [];
            this.getItemReceiveListHeader();
            this.clearSelected();
            this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
        }
        //this.itemCombo.isFilterItemType = true;
    }
    public getItemReceiveListHeader(event?: LazyLoadEvent) {
        //if (this.itemReceiptListItem.length > 0) return;//prevent to call api if has already init
        this.loading = true;

        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemReceiptService.getItemReceipts(
            this.vendorId,
            this.locationIds,          
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.itemReceiptListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    clearItem() {
        this.disabledItem = false;
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.clearSelected();
                        this.itemList = [];
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.itemList = [];
            this.clearSelected();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    getVendorObjChange(params) {
        this.vendorId = [];
        this.vendorName = params.obj.vendorName;
        if (params) {
            this.model.vendorId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
            
            this.vendorId.push(this.model.vendorId);
            this.chartOfAccountObj = {
                accountCode: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountCode : "",
                accountName: params.obj.chartOfAccount ? params.obj.chartOfAccount.accountName : "",
                id: params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "",
                item: params.obj.chartOfAccount
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.clearanceAccountId = params.obj.chartOfAccount ? params.obj.chartOfAccount.id : "";
           
        } else {
            this.model.vendorId = undefined;
            this.model.clearanceAccountId = undefined;
            this.model.billingAddress = new Address();
            this.model.shippingAddress = new Address();
        }
        //if (this.model.receiveFrom == 2) {
        //    this.getPurchaseList();
        //}
        //if (this.model.receiveFrom == 3) {
        //    this.getItemReceiveListHeader();
        //}
    }

    addSubitems(billItem: ItemListDetailCustom) {
        this.loadingOrder = true;

        let input = new GetSubitemInput();
        input.pernetId = billItem.itemId;
        input.locationId = this.locationId;

        this._itemService.getSubitems(input)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let subItem = this.initBillItem(s, this.trimRoundValue(s.qty * billItem.qty));
                    subItem.parentId = billItem.key;
                    subItem.display = billItem.item.showSubItems;
                    subItem.subitemQty = s.qty;
                    this.itemList.push(subItem);
                });
            }, err => {
                this.itemList = this.itemList.filter(f => f.key != billItem.key);
            });
    }

    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params) {
        if (!params) return;
        params.itemTypeId = params.itemType.id;
       
        let obj = this.initBillItem(params, this.qty);

        this.itemId = null;
        this.itemObj = null;
        this.lotObj = null;
        this.qty = 1;

        if (params.itemType.name == "Assembly") {
            obj.key = Guid.create().toString();
            this.addSubitems(obj);
        }

        if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

        if (params.useBatchNo && params.autoBatchNo) {
            let input = new GenerateBatchNoInput();
            input.itemIds = [obj.itemId];
            input.date = moment(this.toUTCDate(this.date));
            this._batchNoService.generateBatchNo(input).subscribe(result => {
                if (result.items && result.items.length) obj.itemBatchNos[0].batchNumber = result.items[0].batchNumber;
                this.itemList.push(obj);
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
            });
        }
        else {
            this.itemList.push(obj);
            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
        }
    }

    initBillItem(params, qty: number): ItemListDetailCustom {
        let accId, acc;
        //if (params.itemType.name == "Service") {
        if (!params.itemType.displayInventoryAccount) {
            accId = params.purchaseAccountId;
            acc = params.purchaseAccount;
        } else {
            accId = this.appSession.tenant.transitAccountId;
            acc = this.appSession.tenant.transitAccount;
        }
        let obj = ItemListDetailCustom.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: params.id,
            lotId: params.lotId,
            lotDetail: params.lotDetail,
            item: params,
            description: "",
            taxId: params.purchaseTaxId,
            itemTypeId: params.itemType.id,
            tax: params.purchaseTax,
            qty: qty,
            unitCost: params.purchaseCost && (!this.IsMultiCurrency || +this.multiCurrencyId == this.model.currencyId) ? params.purchaseCost : 0,
            multiCurrencyUnitCost: this.IsMultiCurrency && params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: accId,
            inventoryAccount: acc,
            itemReceiptId: null,
            orginalQtyFromPurchase: 0,
            displayInventoryAccount: params.itemType.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });

        return obj;
    }


    getMultiCurrencyChangeObj(params) {
        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;

        if (this.currency == params.obj.code) {
            this.hideMultiCurrency = true;
            this.Iscurrency = false;
        }
        else {
            this.Iscurrency = true;
        }

        if (this.model.receiveFrom == 2) {
            this.itemList = [];
            this.multicurrencyIds = [this.multiCurrencyId];
            this.getPurchaseList();
        }

        if (this.showExchangeRate) this.getExchange();
    }
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, (params.itemReceiptId && !this.canEditQty), params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, Number(this.locationId), this.model.useExchangeRate);
        this.index = index;
    }

    updateItem(params: BillItemDetailOutput, index) {
        let obj = ItemListDetailCustom.fromJS({
            id: params.id,
            orderNumber: params.orderNumber,
            orderItemId: params.orderItemId,
            purchaseOrderItem: params.purchaseOrderItem,
            itemId: params.itemId,
            item: params.item,
            lotId: params.lotId,
            LotDetail: params.lotDetail,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
            qty: params.qty,
            unitCost: params.unitCost,
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            discountRate: params.discountRate,
            total: params.total,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            itemReceiptId: params.itemReceiptId,
            isItemReceipt: params.isItemReceipt,
            itemTypeId: params.item,
            key: params.key,
            parentId: params.parentId,
            displayInventoryAccount: params.displayInventoryAccount,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            itemBatchNos: params.itemBatchNos,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList[this.index] = obj;
        this.updateSubitemsQty(obj);

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        console.log(params);
    }
    public deleteItem(index: number) {
        let billItem = this.itemList[index];
        let key = billItem.key;
        this.itemList.splice(index, 1);

        if (key) {
            this.itemList = this.itemList.filter(s => !s.parentId || s.parentId !== key);
        }

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    public calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {
            let subTotal = this.trimRoundValue( i.qty * i.unitCost );
            let totaldiscount = this.trimRoundValue( (subTotal * i.discountRate) / 100 );

            i.total = this.trimRoundValue( subTotal - totaldiscount );// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue( i.total * taxRate );//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }    
    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.itemList) {
            let multisubTotal = this.trimRoundValue( i.qty * i.multiCurrencyUnitCost );
            let totaldiscount = this.trimRoundValue( (multisubTotal * i.discountRate) / 100 );

            i.multiCurrencyTotal = this.trimRoundValue( multisubTotal - totaldiscount );// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue( i.multiCurrencyTotal * taxRate );//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.multiCurrencyTax;
    }

    /****************************
    /* End Edit table list ******
    /****************************/
    public addItemFromPurchase(id: string) {
        this.loadingOrder = true;
        this.disabledItem = true;
        this._purchaseOrderService.getItemPuchaseOrders(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                x.purchaseOrderItems.map(y => {
                    let POobj = PurchaseOrderItemSummaryOut.fromJS({
                        id: null,
                        itemId: y.itemId,
                        item: y.item,                       
                        unit: y.unit,
                        total: y.total,
                        unitCost: y.unitCost,
                        discountRate: y.discountRate * 100,                      
                        tax: y.tax,
                        remain: y.remain,
                        taxId: y.taxId,
                        description: y.description,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        mulitCurrencyUnitCost: y.mulitCurrencyUnitCost,
                        lotId : y.lotId, 
                    });
                    let obj = ItemListDetailCustom.fromJS({
                        //id: y.id,                      
                        orderNumber: x.orderNumber,
                        orderItemId: y.id,
                        purchaseOrderId: x.id,
                        purchaseOrderItem: POobj,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.taxId,
                        tax: y.tax,
                        qty: y.remain,
                        remain: y.remain,
                        unitCost: y.unitCost,
                        multiCurrencyUnitCost: 0,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: y.item.inventoryAccountId,
                        inventoryAccount: y.item.inventoryAccount,
                        itemReceiptId: null,
                        orginalQtyFromPurchase: y.remain,
                        itemName: y.item.itemName,
                        multiCurrencyTotal: y.multiCurrencyTotal,
                        mulitCurrencyUnitCost: y.mulitCurrencyUnitCost,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        lotId : y.lotId, 
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

                    if (this.oldMultiCurrencyId) {
                        if (this.oldMultiCurrencyId != x.multiCurrencyId) {
                            this.message.error(
                                this.l('CanNotPurchaseOrderDifferentCurrency')
                            ); return;
                        }
                        else {
                            this.itemList.push(obj);
                        }
                    }
                    else {
                        this.itemList.push(obj);
                        this.oldMultiCurrencyId = x.multiCurrencyId;
                    }     
                });
                this.locationId = x.locationId;
                this.locationIds = [x.locationId];
                this.multicurrencyIds = [x.multiCurrencyId];
                this.disabledVendor = true;
                this.model.clearanceAccountId = x.vendor.chartOfAccount.id;
                this.chartOfAccountObj = {
                    accountCode: x.vendor.chartOfAccount.accountCode,
                    accountName: x.vendor.chartOfAccount.accountName,
                    id: x.vendor.chartOfAccount.id,
                    item: x.vendor.chartOfAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);
                this.model.vendorId = x.vendorId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                if (this.vendorId.length == 0) {
                    this.vendorId.push(this.model.vendorId);
                    this.getPurchaseList();
                }
                this.model.multiCurrencyTax = x.multiCurrencyTax;
                this.multiCurrencyId = String(x.multiCurrencyId);
                this.symbolMultiCurrrency = this.Iscurrency == true ? x.multiCurrency.code : this.currency;

                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();

                let vendorObj = VendorSummaryDetailOutput.fromJS({
                    accountId: x.vendor.accountId,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.vendor.accountId,
                        accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
                        accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
                    })
                });
                this.vendorCombo.addItem(vendorObj);

                if (this.showBatchNo) this.generateBatchNos(this.itemReceiptDate);
            }
            );
    }

    public addItemFromReceipt(id: string) {
        this.loading = true;
        this._itemReceiptService.getItemReceiptItems(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model.itemReceiptId = x.id;
                //clear variable
                this.hide = true;
                this.itemObj = null;
                this.date = new Date(x.date.toString());
                this.eTa = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.itemReceiptDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                this.model.itemReceiptReference = x.reference;
                x.itemReceiptItems.map(y => {
                    let obj = ItemListDetailCustom.fromJS({
                        id: null,
                        orderNumber: y.orderNumber,
                        purchaseOrderItem: x.itemReceiptItems,
                        orderItemId: y.purchaseOrderItemId,
                        purchaseOrderId: y.purchaseOrderId,
                        itemId: y.itemId,
                        item: y.item,
                        description: y.description,
                        taxId: y.item.purchaseTaxId,
                        tax: y.item.purchaseTax,
                        qty: y.qty,
                        unitCost: y.unitCost,
                        multiCurrencyUnitCost: 0,
                        discountRate: y.discountRate * 100,
                        total: y.total,
                        inventoryAccountId: x.clearanceAccountId,
                        inventoryAccount: x.clearanceAccount,
                        itemReceiptId: y.id,
                        isItemReceipt: true,
                        lotId: y.toLotId,
                        lotDetail: y.toLotDetail,
                        orginalQtyFromPurchase: 0,
                        displayInventoryAccount: true,
                        useBatchNo: y.useBatchNo,
                        autoBatchNo: y.autoBatchNo,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration,
                        itemBatchNos: !y.itemBatchNos ? [] : !y.trackExpiration ? y.itemBatchNos :
                            y.itemBatchNos.map(m => {
                                if (m.expirationDate) m.expirationDate = moment(this.toLocalDate(m.expirationDate));
                                return m;
                            })
                    });
                    this.itemList.push(obj);                    
                });
                this.calculateTotalItem();
                this.calculateMultiCurrencyTotalItem();
                this.disabledVendor = true;
                this.disabledItem = false;
                this.model.vendorId = x.vendorId;
                this.model.reference = x.reference;
                this.model.itemReceiptReference = x.reference;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.clearanceAccountId = x.vendor.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.vendor.chartOfAccount.accountCode,
                    accountName: x.vendor.chartOfAccount.accountName,
                    id: x.vendor.chartOfAccount.id,
                    item: x.vendor.chartOfAccount
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let vendorObj = VendorSummaryDetailOutput.fromJS({
                    accountId: x.vendor.accountId,
                    id: x.vendorId,
                    vendorCode: x.vendor.vendorCode,
                    vendorName: x.vendor.vendorName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.vendor.accountId,
                        accountCode: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountCode : '',
                        accountName: x.vendor.chartOfAccount ? x.vendor.chartOfAccount.accountName : ''
                    })
                });
                this.vendorCombo.addItem(vendorObj);

            }
        );
    }

    public viewOrder(id: string) {
        this.viewOrderModal.showFromBill(id, this.canSeePrice);
    };

    public viewItemReceipt(id: string) {
        this.viewItemReceiptModal.show(id);
    };

    public onDateChangedReceivingDate(date) {
        if (date < this.date) {
            this.date = date;
        }
        this.generateBatchNos(this.itemReceiptDate);
    }
    public save(form, bool: boolean): void {

        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();

        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.billNo = this.model.billNo;
        this.modelEdit.clearanceAccountId = this.model.clearanceAccountId;
        this.modelEdit.date = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.dueDate = moment(this.toUTCDate(this.dueDate));
        this.modelEdit.eta = moment(this.toUTCDate(this.eTa));
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateBillInputReceiveFrom._1 : (this.model.receiveFrom == 2 ? UpdateBillInputReceiveFrom._2 : UpdateBillInputReceiveFrom._3);
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.itemReceiptReference = this.model.itemReceiptReference;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.total = this.model.total;
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;
     
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.vendorId = this.model.vendorId;
        this.modelEdit.itemReceiptId = this.model.itemReceiptId;
        this.modelEdit.convertToItemReceipt = this.model.convertToItemReceipt;
        this.modelEdit.recieptDate = moment(this.toUTCDate(this.itemReceiptDate));
        this.modelEdit.billItems = this.itemList.map(x => {
            let obj = CreateOrUpdateBillItemInput.fromJS({
                id: x.id,
                orderItemId: x.orderItemId,
                purchaseOrderId: x.purchaseOrderId,
                itemReceiptId: x.itemReceiptId,
                itemId: x.itemId,
                lotId: x.lotId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemTypeId: x.item != null ? x.item.itemTypeId : null,
                orginalQtyFromPurchase: x.orginalQtyFromPurchase,
                itemName: x.itemName,
                key: x.key,
                parentId: x.parentId,
                displayInventoryAccount: x.displayInventoryAccount,
                itemBatchNos: !x.itemBatchNos ? [] : !x.trackExpiration ? x.itemBatchNos :
                    x.itemBatchNos.map(m => {
                        let b = new BatchNoItemOutput();
                        b.init(m);
                        if (b.expirationDate) b.expirationDate = moment(this.toUTCDate(b.expirationDate.toDate()));
                        return b;
                    })
            });
            return obj;
        });
        this._billService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }
    
    // Functionality for display has-error class css 
    checkFieldError(i: ItemListDetailCustom): boolean {
        let b = false;
        if (i.id != null) {
            if (i.purchaseOrderItem != null && i.purchaseOrderItem.remain == 0) {
                if (i.qty > i.originalQty) {
                    b = true;
                }
            }

            if (i.purchaseOrderItem != null && i.purchaseOrderItem.remain != 0) {
                let q = i.remain - (i.qty - i.originalQty);
                if (q < 0) {
                    b = true;
                }
            }
        } else {// check if add manual from PO for more 
            if (i.remain != null && i.remain != 0 && i.qty > i.remain) {
                b = true;
            }
        }
        return b;
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
      
        if (form.valid && this.classId && this.locationId && this.model.clearanceAccountId &&
            this.model.vendorId && this.itemList.length > 0 && requireReference) {
                this.confirm(this.model);
                if(this.isValidate == false)
                {
                    this.save(form, bool);
                }
        } else {
            this.scrollTop();
        }
    }

    public reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.locationId = null;
        this.classId = "";
        this.date = new Date();
        this.dueDate = new Date();
        this.eTa = new Date();
        this.purchaseOrderInput = new GetPurchaseOrderListInput();
        this.itemReceiptInput = new GetListItemReceiptInput();
        this.itemReceiptListItem = Array<ItemReceiptSummaryOutput>();
        this.purchaseBalanceItemList = Array<PurchaserOrderSummaryOutput>();
        this.model = new BillDetailOutput();
        this.model.receiveFrom = 1;//init default select none
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustom>();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.model.total = 0;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    onDateChangedDueDate(date) {
        if (!date) return;
        this.dueDate = date;
        if (this.dueDate < this.date) {
            this.date = this.dueDate;
        }
    }

    onDateChangedBillDate(date) {
        if (!date) return;
        this.date = date;
        this.dueDate = this.date;
        this.eTa = this.date;
        if (this.model.receiveFrom != 3) {
            this.itemReceiptDate = this.date;
            this.generateBatchNos(this.itemReceiptDate);
        }
        //if (this.date > this.eTa) {
        //    this.eTa = this.date;
        //}

        if (this.showExchangeRate) this.getExchange();
    }

    onEtdChange(date: Date) {
        if (!date) return;
        if (this.eTa < this.date) {
            this.date = this.eTa;
        }
    }

    hasOrder(): boolean {
        return this.itemList && this.itemList.find(s => s.orderItemId != undefined) != undefined;
    }

    showOrderItem(item: ItemListDetailCustom) {
        let modalRef = this.modalService.show(
            EditPurchaseOrderItemPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    vendorId: this.model.vendorId,
                    vendorName: this.vendorName,
                    locationIds: [this.locationId],
                    currencyIds: this.multiCurrencyId && this.multiCurrencyId != "" ? [+this.multiCurrencyId] : [],
                    itemId: item.itemId,
                    exceptId: item.itemReceiptId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSaved.subscribe((y: PurchaseOrderItemFroBillDto) => {
            let orderItem = PurchaseOrderItemSummaryOut.fromJS({
                id: y.id,
                itemId: y.itemId,
                qty: y.qty,
                remain: y.remainQty,
                total: y.total,
                unitCost: y.unitCost,
            });

            item.orderNumber = y.orderNumber;
            item.orderItemId = y.id;
            item.purchaseOrderId = y.orderId;
        });
    }

    removeOrderItem(item: ItemListDetailCustom) {
        item.orderNumber = null;
        item.orderItemId = null;
        item.purchaseOrderId = null;
    }

    editSubitem(item: ItemListDetailCustom) {
        let modalRef = this.modalService.show(
            EditBillSubitemsPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedBillItem: item,
                    itemList: this.itemList,
                },
                ignoreBackdropClick: true,
            }
        );
    }

    editItemBatchNos(item) {
        let modalRef = this.modalService.show(
            ItemBatchNoPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: item,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: boolean) => {
            if (result) this.calculateTotalItem();
        });
    }

    generateBatchNos(date: Date) {
        if (!this.showBatchNo) return;

        var autoBatchItems = this.itemList.filter(s => s.useBatchNo && s.autoBatchNo);
        if (!autoBatchItems || !autoBatchItems.length) return;

        let input = new GenerateBatchNoInput();
        input.itemIds = autoBatchItems.map(m => m.itemId);
        input.date = moment(this.toUTCDate(date));
        this._batchNoService.generateBatchNo(input).subscribe(result => {
            if (result.items && result.items.length) {
                autoBatchItems.map(i => {
                    let find = result.items.find(f => f.itemId == i.itemId);
                    if (find) {
                        if (!i.itemBatchNos || !i.itemBatchNos.length)  i.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty : i.qty })];
                        i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                    }
                });
            }
        });
    }

    onAutoInventory(event) {
        if (event && this.showBatchNo) this.generateBatchNos(this.itemReceiptDate);
    }
    fitlerTypeSubmit(param: number) {
        if (param == 1) {
            this.filterType = 1;
            this.filterTypeName = "Contain";
        } else if (param == 2) {
            this.filterType = 2;
            this.filterTypeName = "StartWith";
        }
        else {
            this.filterType = 3;
            this.filterTypeName = "Exact";
        }

    }
    resultFetch(params) {
        if (params != undefined && params.length) {
            let obj = params.find(x => x.obj.isDefaultLot);
            obj = obj != undefined ? obj.obj : params[0].obj;
            this.addItem(obj);
        }
    }

    editExchangeRate() {
        let modalRef = this.modalService.show(
            EditExchangeRateDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: this.model.exchangeRate,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: GetExchangeRateDto) => {
            if (result) {
                if (!this.model.exchangeRate) {
                    this.model.exchangeRate = new GetExchangeRateDto(result);
                }
                else {
                    this.model.exchangeRate.bid = result.bid;
                    this.model.exchangeRate.ask = result.ask;
                }
            }
        });
    }
}





