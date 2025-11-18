import { Component, Injector, ViewChild, HostListener, OnInit, ChangeDetectorRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GetItemListInputFind, POSDetailOutput, UpdateStatus, POSPaymentSummaryByPaymentMethodInput, CreateOrUpdateExchangeInput, ExChangeServiceProxy, CustomerCreditServiceProxy, CustomerCreditDetailOutput, CreateCustomerCreditInput, CAddress, CustomerCreditDetailInput, POSPaymoreInput,  } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { PopUpSaleReturnComponent } from '../popup-list-sale-return/popup-list-sale-return.component';
import { PopUpSaleReturnUnPaidComponent } from '../popup-list-sale-return-unpaid/popup-list-sale-return-unpaid.component';
import * as moment from 'moment';

@Component({
    selector: 'view-sale-return',
    templateUrl: './view-sale-return.component.html',
    styleUrls: ['./view-sale-return.component.css'],
    animations: [appModuleAnimation()]
})
    
export class ViewSaleReturnComponent extends AppComponentBase implements OnInit {

    isLoading: boolean = false;
    @ViewChild('viewPopupSaleReturnModal') viewPopupSaleReturnModal: PopUpSaleReturnComponent;
    @ViewChild('viewPopupSaleReturnUnpaidModal') viewPopupSaleReturnUnpaidModal: PopUpSaleReturnUnPaidComponent;
    itemLists: Array<any> = [];
    itemListSAddFrom: Array<any> = [];
    filterItem: GetItemListInputFind;  
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    innerHeightAdd : number;
    displayStatus: boolean = true;
    cache: any;
    id: any;
    sidebar: number;
    display: boolean = false;
    index : number ;

    model : CustomerCreditDetailOutput;
    modelSaleReturn: CreateCustomerCreditInput;
    multiCurrencySymbol : string;
    symbol : string;
    getListSaleReturnUnpaid : boolean = this.permission.isGranted(PermissionName.tenant.pos.getListSaleReturnUnpaid);
    voidSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.voidSaleReturn);
    updateSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.updateSaleReturn);
    getListSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.getListSaleReturn);
    paymentListSaleReturn: POSPaymentSummaryByPaymentMethodInput[] = [];
    isWalkInSaleReturn : boolean = false;
    constructor(injector: Injector,
        private _service: CustomerCreditServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("Pay") + this.corarlApp);
    }
    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 170;
        this.updateHeightContainerMulti();
        this.multiCurrencySymbol = this.appSession.tenant.posCurrency.code;
        this.symbol = this.appSession.tenant.posCurrency.symbol;
        this.model = new CustomerCreditDetailOutput();
        this.modelSaleReturn = new CreateCustomerCreditInput();
        this.id = this._route.snapshot.params['id'];
        this.refreshListItem();
        this.getExchange();
    }

    getExchange() {
        let date = moment(new Date());
        let fromCurency = this.appSession.tenant.posCurrencyId;
        let toCurrency = this.appSession.tenant.currencyId;
        this._exchangeService.getExChangeCurrency(moment(date), fromCurency, toCurrency)
            .subscribe((result) => {
                this.exchaneModel = result;
                this.exchangeRate = this.exchaneModel == undefined || this.exchaneModel.fromCurrencyId == this.exchaneModel.toCurrencyId ? 1 : this.exchaneModel.isInves ? 1 / this.exchaneModel.ask : this.exchaneModel.bid;
                return result;
            });
    }

    updateHeightContainerMulti() {
        setTimeout(() => {
            this.setMinHeightTable();
            let fullHeight = window.innerHeight - (this.defaultMaxHeightList);

            let listHeight = fullHeight ;

            this.innerHeightAdd = listHeight - 150 - 20;
            this.setMinHeightTable(".full-height", this.innerHeightAdd);

        }, 100);


    }

    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 110;
        this.setMinHeightTable();
        this.updateHeightContainerMulti();
   }
    private refreshListItem(event?: LazyLoadEvent) {
       // this.isLoading = true;
        this.setMinHeightTable();
        this.updateHeightContainerMulti();
        this._service.getDetailForPOS(this.id)
            .subscribe((result) => {  

                this.model = result;
                this.itemLists = result.itemDetail;
                this.model.paymentSummaries = result.paymentSummaries;
                this.invoiceBalance = result.multiCurrencyTotal - result.charge;
                this.dispayCharge = result.charge;
                this.balance = this.invoiceBalance;
                //this.loading = false;
            });
    }

    viewPOS() 
    {
        this.updateHeightContainerMulti();
        this.viewPopupSaleReturnModal.show(this.model.location.id, this.model.customerId);
    };
    viewSaleReturnListUnPaid() {
        this.updateHeightContainerMulti();
        this.viewPopupSaleReturnUnpaidModal.show(this.model.location.id, this.model.customerId);
    }
    close(form: NgForm): void {
           this.updateHeightContainerMulti();
    }
    updateItem(params :POSDetailOutput)
    { 
        if(params != null)
        {
            this.id = params.id;
        }
        this.updateHeightContainerMulti();
      
        this.refreshListItem();
    }

    updateItemUppaid(params :POSDetailOutput)
    { 
        if(params != null)
        {
            this.id = params.id;
        }
        this.updateHeightContainerMulti();
      
        this.refreshListItem();

    }

    VoidStatus() {

        this.message.confirm(
            this.l('AreYouSureToVoid'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.isLoading = true;
                    let input = new UpdateStatus();
                    input.id = this.id;
                    this._service.updateStatusToVoid(input)
                        .pipe(finalize(() => this.isLoading = false))
                        .subscribe((result) => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this.updateHeightContainerMulti();
                            this.refreshListItem();

                        });
                }
            }
        );

        
    }

    isRefund: boolean = false;
    paymentList: POSPaymentSummaryByPaymentMethodInput[] = [];
    invoiceBalance: number;
    balance: number;
    exchangeRate: number;
    exchaneModel: CreateOrUpdateExchangeInput = new CreateOrUpdateExchangeInput();
    dispayCharge: number;
    loading: boolean;
    pay() {
        this.isRefund = true;
    }

    saveSaleReturn(): void {

        if (this.paymentList.length == 0) return;

        this.loading = true;
        
        let input = new POSPaymoreInput();
        input.id = this.model.id;
        input.receivePayments = this.paymentList;
        input.date = moment(this.toUTCDate(new Date()));

        this._service.refundMore(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.isRefund = false;
                this.refreshListItem();
            });
    }
    checkOut(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.saveSaleReturn();
    }
    payMore(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.balance = this.model.multiCurrencyTotal - this.dispayCharge;
    }

    discard() {
        this.isRefund = false;
        this.dispayCharge = this.model.multiCurrencyTotal - this.invoiceBalance;
        this.balance = this.invoiceBalance;
    }

}



