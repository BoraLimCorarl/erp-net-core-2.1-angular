import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    PayBillServiceProxy, PayBillDetailOutput, EntityDtoOfGuid, GetListFindLockInput, GetListLockOutput, LockServiceProxy, PayBillDetailItemOutput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { NgForm } from '@angular/forms';
import { TabsetComponent } from 'ngx-bootstrap';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ExpensePayBillModalComponent } from '../expense-popup/expense-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
@Component({
  selector: 'app-view-detail-pay-bills',
  templateUrl: './view-detail-pay-bills.component.html',
  styleUrls: ['./view-detail-pay-bills.component.css'],
  animations: [appModuleAnimation()]
})
export class ViewDetailPayBillsComponent extends AppComponentBase  implements OnInit {

    @ViewChild('expensePopupModal') expensePopupModal: ExpensePayBillModalComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.update);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.payBill.canViewAccount);
    loading: boolean = false;
    model: PayBillDetailOutput;
    date: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    noWidth = "150px";
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    innerHeight = 200;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbolMultiCurrrency: string;
    cols: Array<any>;
    itemDetail: Array<any> = [];
    vendorCreditItems: Array<any> = [];

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    constructor(
        injector: Injector, private _payBillService: PayBillServiceProxy,
        private _route: ActivatedRoute, private titleService: Title,
        private _lockService : LockServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ViewPayBill") + this.corarlApp)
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
                columnTitle: this.l("Vendor"),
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
        this.model = new PayBillDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [4,13];
        this.getLockTransaction();
    }

    get displayExchangeRate(): string {

        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        //Use Payment/CashTransaction Exchange
        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.ask : this.model.exchangeRate.bid}`;
    }

    displayInvoiceExchangeRate(bill: PayBillDetailItemOutput) {

        if (!bill.exchangeRate || !bill.multiCurrencyId || this.model.multiCurrencyId == bill.multiCurrencyId) return "";

        //Use Credit/Transaction Exchange
        return `${bill.exchangeRate.fromCurrencyCode}/${bill.exchangeRate.toCurrencyCode} = ${bill.exchangeRate.isInves ? "1/" + bill.exchangeRate.bid : bill.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.model.multiCurrencyId && +this.model.multiCurrencyId != this.model.currencyId;
    }


    expense() {
        this.expensePopupModal.viewExpense(this.model, this.model.payBillExpenseItems);
    }

    private getDetail() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.loading = true;     
        this.entity.id = this._route.snapshot.params['id'];
        this._payBillService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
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
            this.date = new Date(x.paymentDate.toString());
            x.payBillDetailItems.map((s, index) => {
                s.multiCurrencyCode = s.bill ? s.bill.multiCurrency.code : s.vendorCredit.multiCurrency.code;
                if (s.billId) {
                    this.itemDetail.push(s);
                } else if (s.vendorCreditId) {
                    this.vendorCreditItems.push(s);
                }
                //console.log(this.itemDetail);
            });
        });
    }


    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._payBillService.delete(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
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
                        s.transactionNo == this.model.payBillNo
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

    //delete(): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', this.model.payBillNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.loading = true;
    //                this._payBillService.delete(this._route.snapshot.params['id'])
    //                    .pipe(finalize(() => this.loading = false))
    //                    .subscribe((result) => {
    //                        this.backToPrevious();
    //                    });
    //            }
    //        }
    //    );
    //}

    close(form: NgForm): void {
        this.backToPrevious();
    }
}
