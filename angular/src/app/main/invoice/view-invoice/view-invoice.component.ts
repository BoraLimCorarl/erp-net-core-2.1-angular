import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import * as moment from 'moment';
import {
    InvoiceSaleServiceProxy, InvoiceDetailOutput, EntityDtoOfGuid, CAddress as Address,
    GetListViewHistoryInput, ReceivePaymentServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CreateOrUpdateExchangeInput, ExChangeServiceProxy
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { AppConsts } from '@shared/AppConsts';
import { PrintInvoiceComponent } from '../print-invoice/print-invoice.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { ViewItemBatchNoPopupComponent } from '../../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';

@Component({
    selector: 'app-view-invoice',
    templateUrl: './view-invoice.component.html',
    styleUrls: ['./view-invoice.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewInvoiceComponent extends PdfPreviewComponentBase implements OnInit {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    /*@ViewChild('viewInvoicePrint') viewInvoicePrint: PrintInvoiceComponent;*/
    roundingCost: number = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
    canViewHistory: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.viewInvoiceHistory);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToPublish);
    loading: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.delete);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.chooseAccounts);
    model: InvoiceDetailOutput;
    date: Date;
    orderDate: Date;
    issueDate: Date;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbolMultiCurrrency: string;
    etd: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    viewHistory: boolean = false;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    receivePaymentInput: GetListViewHistoryInput;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;

    constructor(injector: Injector,
        private _invoiceService: InvoiceSaleServiceProxy,
        private titleService: Title,
        private _lockService : LockServiceProxy,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute) {
        super(injector);
        this.titleService.setTitle(this.l("ViewInvoice") + this.corarlApp);
    }


    ngOnInit() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.model = new InvoiceDetailOutput();
        this.getDetail();
        this.receivePaymentInput = new GetListViewHistoryInput();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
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
        this._invoiceService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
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
            //this.date = this.toLocalDate(x.date);
            //this.etd = this.toLocalDate(x.etd);
           
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.model.invoiceItems = x.invoiceItems.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            if (x.itemIssueNo) {
                //this.issueDate = this.toLocalDate(x.itemIssueDate);
            }
            let check = this.checkIfExist(x.invoiceItems, "itemId", null);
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

    printInvoice() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._invoiceService.print(this.entity).pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                /*this.viewInvoicePrint.show(filePath);*/
                this.showPreview(filePath);
        });
    }


    close(form: NgForm): void {
        this.backToPrevious();
    }
    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }

    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._invoiceService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.invoiceNo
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
    //delete(): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', this.model.invoiceNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.entity.id = this._route.snapshot.params['id'];
    //                this.loading = true;
    //                this._invoiceService.delete(this.entity.id)
    //                    .pipe(finalize(() => this.loading = false))
    //                    .subscribe((result) => {
    //                        this.backToPrevious();
    //                    });
    //            }
    //        }
    //    );
    //}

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

    getPayBillHistory(): void {
        this.viewHistory = !this.viewHistory;
        if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) return;
        this.loading = true;
        this.receivePaymentInput.id = this._route.snapshot.params['id'];
        this._receivePaymentService.viewInvoiceHistory(this.receivePaymentInput)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    hasOrder(): boolean {

        return this.model.invoiceItems && this.model.invoiceItems.find(s => s.orderItemId != undefined) != undefined;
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
