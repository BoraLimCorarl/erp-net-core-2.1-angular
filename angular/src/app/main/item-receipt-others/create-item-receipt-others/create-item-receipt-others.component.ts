import { Component, OnInit, Injector, ViewChild, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import * as moment from 'moment';
import {
    ItemReceiptOtherServiceProxy, CreateItemReceiptOtherInput, CAddress as Address, CreateOrUpdateItemReceiptItemOtherInput,
    ItemSummaryOutput, ChartAccountSummaryOutput, ItemReceiptItemOtherDetailOutput, ItemIdsListInput, ItemServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GenerateBatchNoInput, BatchNoItemOutput, BatchNoServiceProxy, GetItemListInputFindFilterType,
    JournalReportOutputJournalCode,
    JournalTransactionTypeAppserviceServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ItemReceiptEditItemComponent } from '@app/main/item-receipt/edit-popup/edit-popup.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ItemBatchNoPopupComponent } from '../../item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { CreateShotCutItemComponent } from '@app/main/item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { BrowseItemComponent } from '@app/main/item-receipt/browse-items/browse-item.component';
import { PrintBarcodeComponent } from '@app/main/items/print-barcode/print-barcode.component';
@Component({
    selector: 'app-create-item-receipt-others',
    templateUrl: './create-item-receipt-others.component.html',
    styleUrls: ['./create-item-receipt-others.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateItemReceiptOthersComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);

    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('itemReceiptEditItem') editModal: ItemReceiptEditItemComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    hide: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date;
    chartOfAccountObj: ChartAccountCombo;
    itemList: ItemListDetailCustomDto[];
    locationId: string;
    disableItem: boolean = false;
    classId: string;
    itemObj: any;   
    itemId: string;
    status: string;
    index: number;
    disabled: boolean = false;
    circular: boolean = false;
    qty: number = 1;
    vendors: Array<string>;
    model: CreateItemReceiptOtherInput;
    loadingOrder: boolean = false;
    errorValidationList: any[];
    isAutoSequence: boolean = false;
    requireReference: boolean;
    locationIds: any;
    @ViewChild('printBarcodeComponent') printBarcodeComponent: PrintBarcodeComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    filterTypeName: string = "Exact";
    filterType: GetItemListInputFindFilterType = 3;
    viewTitle :string;
    constructor(injector: Injector,
        private _itemReceiptService: ItemReceiptOtherServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _batchNoService: BatchNoServiceProxy,
        private _transactionType : JournalTransactionTypeAppserviceServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewItemReceiptOther") + this.corarlApp);
    }
    locationChange(params) {
        this.locationIds = [params];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.date);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.itemList.map(x => {
            x.toLotId = null;
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.date);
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
    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
        this.getTextViewTitle();
    }

    getTextViewTitle(){
           
        this._transactionType.getTransactionType(5).subscribe(result =>{
                   this.viewTitle = result.name;
                   let newTitle = `${this.l("CreateNewItemReceipt")} (${this.viewTitle})`;
                   this.titleService.setTitle(newTitle + this.corarlApp);
        });
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }
  
    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {
                    isHasAccountId : true,
                    locationId : this.locationId,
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
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
        ) {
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
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == Number(this.locationId) &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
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

    updateStatus(status) {
        this.model.status = status;        
    }   
    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 2;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.chartOfAccountObj = new ChartAccountCombo();
        this.model = new CreateItemReceiptOtherInput();     
        this.model.total = 0;
        this.model.reference = "";
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<ItemListDetailCustomDto>();
        this.date = new Date();
        if (this.appSession.tenant.itemRecieptOther) {
            this.model.clearanceAccountId = this.appSession.tenant.itemRecieptOtherId;
            this.chartOfAccountObj = {
                accountCode: this.appSession.tenant.itemRecieptOther ? this.appSession.tenant.itemRecieptOther.accountCode : '',
                accountName: this.appSession.tenant.itemRecieptOther ? this.appSession.tenant.itemRecieptOther.accountName : '',
                id: this.appSession.tenant.itemRecieptOtherId,
                item: this.appSession.tenant.itemRecieptOther
            }
            if(this.chartOfAccount) this.chartOfAccount.addAccount(this.chartOfAccountObj);
        }
        this.classId = String(this.appSession.tenant.classId);
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = String(this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? String(this.appSession.tenant.locationId) : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];
    }

    getAccountId(id: string) {
        this.model.clearanceAccountId = id;
    }
    clearItem() {
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.itemList = [];
            this.clearSelected();
        }
    }

    clearSelected() {
        this.disabled = false;
        this.hide = false;
        this.disableItem = false;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
    }
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    addItem(params) {
        if (!params) return;
        let obj = ItemListDetailCustomDto.fromJS({
            id: null,
            orderNumber: "",
            orderItemId: null,
            //purchaseOrderItem: PurchaseOrderItemSummaryOut,
            itemId: params.id,
            item: params,
            toLotId: params.lotId,
            toLotDetail: params.toLotDetail,
            description: "",
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            qty: this.qty ? this.qty : 1,
            unitCost: params.purchaseCost ? params.purchaseCost : 0,
            discountRate: 0,
            total: params.purchaseCost,
            inventoryAccountId: params.inventoryAccountId,
            inventoryAccount: params.inventoryAccount,
            useBatchNo: params.useBatchNo,
            autoBatchNo: params.autoBatchNo,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration,
        });

        if (obj.useBatchNo || obj.trackSerial || obj.trackExpiration) obj.itemBatchNos = [BatchNoItemOutput.fromJS({ batchNumber: '', qty: obj.qty })];

        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;

        if (params.useBatchNo && params.autoBatchNo) {
            let input = new GenerateBatchNoInput();
            input.itemIds = [obj.itemId];
            input.date = moment(this.toUTCDate(this.date));
            this._batchNoService.generateBatchNo(input).subscribe(result => {
                if (result.items && result.items.length) obj.itemBatchNos[0].batchNumber = result.items[0].batchNumber;
                this.itemList.push(obj);
                this.calculateTotalItem();
            });
        }
        else {
            this.itemList.push(obj);
            this.calculateTotalItem();
        }
    }


    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.canSeePrice, this.canEditAccount, this.disableItem, params.orderNumber ? true : false, Number(this.locationId));
        this.index = index;
    }

    updateItem(params: any, ind) {
        this.itemList[this.index] = params;
        this.calculateTotalItem();
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
        if (this.itemList.length == 0) {
            this.disabled = false;
            this.hide = false;
            this.disableItem = false;
        }
    }

    deleteAllItem() {
        this.itemList = [];
        this.disabled = false;
        this.hide = false;
        this.model.total = 0;
    }

    private calculateTotalItem() {
        this.model.total = 0;
        for (let i of this.itemList) {
            let subTotal = this.round(i.qty * i.unitCost, this.roundingDigit || 2);
            let total = this.round((subTotal * i.discountRate) / 100, this.roundingDigit || 2);
            i.total = this.round(subTotal - total, this.roundingDigit || 2);
            this.model.total += i.total;
        }
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.date = moment(this.toUTCDate(this.date));

        this.model.items = this.itemList.map(x => {
            let obj = CreateOrUpdateItemReceiptItemOtherInput.fromJS({
                id: null,
                itemId: x.itemId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                inventoryAccountId: x.inventoryAccountId,
                toLotId: x.toLotId,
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
        this._itemReceiptService.create(this.model)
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.checkListError();
        let requireReference = true;      
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && this.model.inventoryTransactionTypeId
            && this.model.clearanceAccountId && requireReference
            && this.itemList.length > 0 && this.errorList.length == 0 && this.errorValidationList.length == 0
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    checkListError() {
        this.errorList = [];
        this.errorValidationList = [];
        for (let i of this.itemList) {
            if (i.qty > i.remain) {
                this.errorList.push(i.item.itemName);
            }
            if (i.total == null || i.inventoryAccountId == null || !i.qty || i.discountRate == null) {
                this.errorValidationList.push(i.item ? i.item.itemName : i.inventoryAccount.accountName);
            }
        }
    }

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.clearSelected();
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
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

    qtyChange(item, event) {
        this.calculateTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

    onDateChanged(date: Date) {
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
                    if (find) i.itemBatchNos.map(b => b.batchNumber = find.batchNumber);
                });
            }
        });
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
    printBarcode() {
        let params: any[] = [];
        this.itemList.filter(x => (x.item != null || x.item != undefined) && x.item.barcode != undefined).map(v => {
            let find = params.find(t => t.id == v.item.id);

            if (find) {
                find.qty += v.qty;
            }
            else {
                let obj = {
                    qty: v.qty,
                    id: v.item.id,
                    itemCode: v.item.itemCode,
                    itemName: v.item.itemName,
                    barcode: v.item.barcode
                }
                params.push(obj);
            }
        });
        this.printBarcodeComponent.show(params);
    }
}
