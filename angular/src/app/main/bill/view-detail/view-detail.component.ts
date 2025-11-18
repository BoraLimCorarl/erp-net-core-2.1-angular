import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import * as moment from 'moment';
import {
    BillServiceProxy, BillDetailOutput, EntityDtoOfGuid, CAddress as Address,
    PayBillServiceProxy, GetListViewHistoryInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ViewItemBatchNoPopupComponent } from '../../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';

@Component({
    selector: 'app-view-detail',
    templateUrl: './view-detail.component.html',
    styleUrls: ['./../bill.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewDetailComponent extends AppComponentBase implements OnInit {
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    canViewHistory: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.viewHistory);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToVoid);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.delete);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToPublish);
    loading: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.chooseAccounts);
    model: BillDetailOutput;
    date: Date;
    eTa: Date;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    itemReceiptDate: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    viewHistory: boolean = false;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    symbolMultiCurrrency: string;
    payBillInput: GetListViewHistoryInput;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    constructor(injector: Injector, private _billService: BillServiceProxy ,private titleService: Title, private _payBillService: PayBillServiceProxy,
        private _route: ActivatedRoute,
        private modalService: BsModalService,
        private _exchangeService: ExChangeServiceProxy,
        private _lockService : LockServiceProxy) {
        super(injector);
        this.titleService.setTitle(this.l("ViewBill") + this.corarlApp);
    }


    ngOnInit() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.model = new BillDetailOutput();
        this.getDetail();
        this.payBillInput = new GetListViewHistoryInput();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [3];
        this.getLockTransaction();
    }

    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.model.multiCurrency && +this.model.multiCurrency.id != this.model.currencyId;
    }


    private getDetail() {
        this.symbol = String(this.appSession.tenant.currency.code);
      
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._billService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            if (this.IsMultiCurrency == true && x.multiCurrency != null)
            {
                this.symbolMultiCurrrency = x.multiCurrency.code;
            }
            if (this.currency == x.multiCurrency.code) {

                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }
            this.date = new Date(x.date.toString());
            this.eTa = new Date(x.eta.toString());
            this.itemReceiptDate = new Date(x.itemReceiptDate.toString());
            this.model.convertToItemReceipt = x.convertToItemReceipt;
            if (this.model.itemReceiptNo != null) {
                this.itemReceiptDate = this.toLocalDate(x.itemReceiptDate);
            }

            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.model.billItems = x.billItems.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            let check = this.checkIfExist(x.billItems, "itemId", null);
            if (check.bool) {
                this.isAccount = true;
                this.activeTap = 1;
                this.title = this.l("AccountInfo");
                //this.staticTabs.tabs[0].disabled = true;
                //this.staticTabs.tabs[1].active = true;
            } else {
                this.title = this.l("ItemInfo");
                this.isAccount = false;
                this.activeTap = 0;
                //this.staticTabs.tabs[0].active = true;
                //this.staticTabs.tabs[1].disabled = true;
            }

        });
    }


    close(form: NgForm): void {
        this.backToPrevious();
    }

    updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._payBillService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 1;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    updateToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._payBillService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 2;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    updateToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._payBillService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 3;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    getPayBillHistory(): void {
        this.viewHistory = !this.viewHistory;
        if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) return;
        this.primengTableHelper.showLoadingIndicator();
        this.payBillInput.id = this._route.snapshot.params['id'];
        this._payBillService.viewBillHistory(this.payBillInput).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }

    //delete(): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', this.model.billNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.loading = true;
    //                this.entity.id = this._route.snapshot.params['id'];
    //                this._billService.delete(this.entity.id)
    //                    .pipe(finalize(() => this.loading = false))
    //                    .subscribe((result) => {
    //                    this.backToPrevious();
    //                });
    //            }
    //        }
    //    );
    //}

    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }

    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._billService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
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

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.model.billNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)){
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }

    hasOrder(): boolean {
        return this.model.billItems && this.model.billItems.find(s => s.orderItemId != undefined) != undefined;
    }

    viewItemBatchNos(item) {
        let modalRef = this.modalService.show(
            ViewItemBatchNoPopupComponent,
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
    }
}
