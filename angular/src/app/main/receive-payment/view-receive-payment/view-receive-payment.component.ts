import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    ReceivePaymentServiceProxy, ReceivePaymentDetailOutput, EntityDtoOfGuid, GetListFindLockInput, GetListLockOutput, LockServiceProxy, ReceivePaymentDetailItemOutput
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ExpensePayBillModalComponent } from '@app/main/pay-bills/expense-popup/expense-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
    selector: 'app-view-receive-payment',
    templateUrl: './view-receive-payment.component.html',
    styleUrls: ['./view-receive-payment.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewReceivePaymentComponent extends AppComponentBase implements OnInit {

    @ViewChild('expensePopupModal') expensePopupModal: ExpensePayBillModalComponent;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbolMultiCurrrency: string;
    innerHeight = 200;
    loading: boolean = false;
    model: ReceivePaymentDetailOutput;
    date: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.delete);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.canViewAccount);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    noWidth = "150px";
    cols: Array<any>;
    itemDetail: Array<any> = [];
    customerCreditItems: Array<any> = [];

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    constructor(
        injector: Injector, 
        private _receivePaymentService: ReceivePaymentServiceProxy, 
        private titleService: Title,
        private _route: ActivatedRoute,
        private _lockService : LockServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ViewReceivePayment") + this.corarlApp);
    }

    get displayExchangeRate(): string {

        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        //Use Payment/CashTransaction Exchange
        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.ask : this.model.exchangeRate.bid}`;
    }

    displayInvoiceExchangeRate(bill: ReceivePaymentDetailItemOutput) {

        if (!bill.exchangeRate || !bill.multiCurrencyId || this.model.multiCurrencyId == bill.multiCurrencyId) return "";

        //Use Credit/Transaction Exchange
        return `${bill.exchangeRate.fromCurrencyCode}/${bill.exchangeRate.toCurrencyCode} = ${bill.exchangeRate.isInves ? "1/" + bill.exchangeRate.bid : bill.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.model.multiCurrencyId && +this.model.multiCurrencyId != this.model.currencyId;
    }


    expense() {
        this.expensePopupModal.viewExpense(this.model, this.model.receivePaymentExpenseItems);
    }

    ngOnInit() {
        this.cols = [
            {
                columnTitle: this.l("Date"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("DueDate"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("Customer"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("Currency"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("OpenBalance"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("Payment"),
                columnLength: 150,
            },
            {
                columnTitle: this.l("TotalAmount"),
                columnLength: 150,
            }
        ];
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.model = new ReceivePaymentDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [8,13];
        this.getLockTransaction();
    }

    //delete(): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', this.model.receivePaymentNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.loading = true;
    //                this._receivePaymentService.delete(this._route.snapshot.params['id'])
    //                    .pipe(finalize(() => this.loading = false))
    //                    .subscribe((result) => {
    //                        this.backToPrevious();
    //                    });
    //            }
    //        }
    //    );
    //}

    private getDetail() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._receivePaymentService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;

            if (this.IsMultiCurrency == true && x.multiCurrency != null) {
                this.symbolMultiCurrrency = x.multiCurrency.code;
            }

            if (this.currency == x.multiCurrency.code) {
                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }

            this.date = new Date(x.receivePaymentDate.toString());

            x.receivePaymentDetailItems.map((s, index) => {
                //s.multiCurrencyCode = s.invoice ? s.invoice.multiCurrency.code : s.customerCredit.multiCurrency.code;
                if (s.invoiceId) {
                    this.itemDetail.push(s);
                } else {
                    this.customerCreditItems.push(s);
                }
            });
        });
    }


    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._receivePaymentService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.receivePaymentNo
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


    delete(params : any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }

    close(form: NgForm): void {
        this.backToPrevious();
    }

}
