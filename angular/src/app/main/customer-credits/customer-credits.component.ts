import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    CustomerCreditServiceProxy, CustomerCreditDetailOutput, EntityDtoOfGuid, CAddress as Address, ReceivePaymentServiceProxy, GetListViewHistoryInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { NgForm } from '@angular/forms';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { PermissionName } from 'app/shared/common/auth/permission-name.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ViewItemBatchNoPopupComponent } from '../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
@Component({
    selector: 'app-customer-credits',
    templateUrl: './customer-credits.component.html',
    styleUrls: ['./customer-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerCreditsComponent extends AppComponentBase implements OnInit {
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToDraft);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToPublish);
    canViewHistory: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.viewCustomerCreditHistory);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.delete);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.customerCreditChooseAccounts);
    loading: boolean = false;
    model: CustomerCreditDetailOutput;
    date: Date;
    dueDate: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    Iscurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbolMultiCurrrency: string;

    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    viewHistory: boolean = false;
    receivePaymentInput: GetListViewHistoryInput;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;


    constructor(injector: Injector,
        private _customerCreditService: CustomerCreditServiceProxy,
        private titleService: Title,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute) {
        super(injector);
        this.titleService.setTitle(this.l("ViewCustomerCredit") + this.corarlApp);
    }


    ngOnInit() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.receivePaymentInput = new GetListViewHistoryInput();
        this.model = new CustomerCreditDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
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
        this._customerCreditService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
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

    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }

    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._customerCreditService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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

                if (days <= 0 && (checks != undefined && checks.length)) {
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

    close(form: NgForm): void {
        this.backToPrevious();
    }

    private updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._receivePaymentService.updateStatusToDraft(this.entity).subscribe((result) => {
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
                    this._receivePaymentService.updateStatusToPublish(this.entity).subscribe((result) => {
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
                    this._receivePaymentService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 3;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    getCustomerCreditHistory(): void {
        this.viewHistory = !this.viewHistory;
        if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) return;
        this.primengTableHelper.showLoadingIndicator();
        this.receivePaymentInput.id = this._route.snapshot.params['id'];
        this._receivePaymentService.viewCustomerCreditHistory(this.receivePaymentInput).subscribe((result) => {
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
