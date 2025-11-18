import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    VendorCreditServiceProxy, VendorCreditDetailOutput, EntityDtoOfGuid, CAddress as Address, PayBillServiceProxy, GetListViewHistoryInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy
} from '@shared/service-proxies/service-proxies';

import { NgForm } from '@angular/forms';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { PermissionName } from 'app/shared/common/auth/permission-name.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import * as moment from 'moment';
import { ViewItemBatchNoPopupComponent } from '../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
@Component({
    selector: 'app-vendor-credits',
    templateUrl: './vendor-credits.component.html',
    styleUrls: ['./vendor-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class VendorCreditsComponent extends AppComponentBase implements OnInit {
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.updateToPublish);
    canViewHistory: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.viewVendorCreditHistory);
    loading: boolean = false;
    model: VendorCreditDetailOutput;
    date: Date;
    dueDate: Date;
    issueDate: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    Iscurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    itemReceiptDate: Date;  
    symbolMultiCurrrency: string;
    symbol: string;
    viewHistory: boolean = false;
    payBillInput: GetListViewHistoryInput;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canSeePrice);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.delete);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.bill.canViewAccount);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    constructor(injector: Injector, private _vendorCreditService: VendorCreditServiceProxy, private _payBillService: PayBillServiceProxy, private titleService: Title ,
        private _route: ActivatedRoute,
        private modalService: BsModalService,
        private _exchangeService: ExChangeServiceProxy,
        private _lockService : LockServiceProxy) {
        super(injector);
        this.titleService.setTitle(this.l("ViewVendorCredit") + this.corarlApp);
    }


    ngOnInit() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.payBillInput = new GetListViewHistoryInput();
        this.model = new VendorCreditDetailOutput();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.getDetail();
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

    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }

    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._vendorCreditService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.creditNo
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


    private getDetail() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._vendorCreditService.getDetail(this.entity.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x; 
                if (this.IsMultiCurrency == true && x.multiCurrency != null) {
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                }
                if (this.currency == x.multiCurrency.code) {

                    this.Iscurrency = false;
                }
                else {
                    this.Iscurrency = true;
                }
                this.date = new Date(x.creditDate.toString());
                this.dueDate = new Date(x.dueDate.toString());
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
                this.model.convertToItemIssueVendor = x.convertToItemIssueVendor;
                this.issueDate = new Date(x.issueDate.toString());
                this.model.itemDetail = x.itemDetail.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                let check = this.checkIfExist(x.itemDetail, "itemId", null);
                if (check.bool) {
                    this.isAccount = true;
                    this.activeTap = 1;
                    this.title = this.l("AccountInfo");
                } else {
                    this.title = this.l("ItemInfo");
                    this.isAccount = false;
                    this.activeTap = 0;
                }

            });
    }


    close(form: NgForm): void {
        this.backToPrevious();
    }

    private updateToDraft(params: any, index: number): void {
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

    private updateToPublish(params: any, index: number): void {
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


    private updateToVoid(params: any, index: number): void {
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


    getVendorCreditHistory(): void {
        this.viewHistory = !this.viewHistory;
        if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) return;
        this.primengTableHelper.showLoadingIndicator();
        this.payBillInput.id = this._route.snapshot.params['id'];
        this._payBillService.viewVendorCreditHistory(this.payBillInput).subscribe((result) => {
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
        });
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
