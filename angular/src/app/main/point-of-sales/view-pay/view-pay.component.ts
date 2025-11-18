import { Component, Injector, ViewChild, HostListener, OnInit, ChangeDetectorRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInputFind, POSServiceProxy, POSDetailOutput, POSPaymentSummaryByPaymentMethodOutPut, UpdateStatus, POSPaymentSummaryByPaymentMethodInput, CreateOrUpdateExchangeInput, ExChangeServiceProxy, POSPaymoreInput, POSStoreCreditPaymentInput,  } from '@shared/service-proxies/service-proxies';
import { FilterOption } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ViewPopupPointOfSaleComponent } from '../view-popup-point-of-sale/view-popup-point-of-sale.component';
import { ActivatedRoute } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { PrintSaleOrderComponent } from '../../sale-orders/print-sale-order/print-sale-order.component';
import { AppConsts } from '../../../../shared/AppConsts';
import { DATE } from '../../../../../node_modules/ngx-bootstrap/chronos/units/constants';
import { ViewPopupUnpaidInvoiceComponent } from '../view-popup-unpaid-invoice/view-popup-unpaid-invoice.component';

@Component({
    selector: 'create-pay',
    templateUrl: './view-pay.component.html',
    styleUrls: ['./view-pay.component.css'],
    animations: [appModuleAnimation()]
})
    
export class ViewPayComponent extends AppComponentBase implements OnInit {

    isLoading: boolean = false;
    @ViewChild('viewPopupPointOfSaleModal') viewPopupPointOfSaleModal: ViewPopupPointOfSaleComponent;
    @ViewChild('ViewPopupUnpaidInvoiceModal') ViewPopupUnpaidInvoiceModal: ViewPopupUnpaidInvoiceComponent;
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

    model : POSDetailOutput;
    multiCurrencySymbol : string;
    symbol : string;
    customerId : string;
    locationId: number;
   // paymentListCredit: POSStoreCreditPaymentInput[] = [];
    canGet: boolean = this.permission.isGranted(PermissionName.tenant.pos.get);
    canPirnt: boolean = this.permission.isGranted(PermissionName.tenant.pos.print);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.pos.void);
    constructor(injector: Injector,
        private _service: POSServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private cdref: ChangeDetectorRef) {
        super(injector);
        this.titleService.setTitle(this.l("Pay") + this.corarlApp);
    }
    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 170;
        this.updateHeightContainerMulti();
        this.multiCurrencySymbol = this.appSession.tenant.posCurrency.code;
        this.symbol = this.appSession.tenant.posCurrency.symbol;
        this.model = new POSDetailOutput();
        this.id = this._route.snapshot.params['id'];
        this.refreshListItem();

        this.getExchange();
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
        this._service.getDetail(this.id)
            .subscribe((result) => {  

                this.model = result;
                this.customerId = result.customerId;
                this.locationId = result.location.id;
                this.itemLists = result.invoiceItems;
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
        this.viewPopupPointOfSaleModal.show(this.model.location.id);
    };

    viewUnPaidInvoice() 
    {
        this.updateHeightContainerMulti();
        this.ViewPopupUnpaidInvoiceModal.show(this.model.location.id);
    };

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

    //     if(params != null)
    //     {
    //     this.id =params.id;
    //     this.model = params;
    //     this.itemLists = params.invoiceItems;
    //     this.model.paymentSummaries = params.paymentSummaries;
    //    }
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


    @ViewChild('viewPOSPrint') viewPOSPrint: PrintSaleOrderComponent;

    print() {
        this.isLoading = true;
        let input = new UpdateStatus();
        input.id = this.id;
        //this._service.print(input)
        //    .pipe(finalize(() => this.isLoading = false))
        //    .subscribe((result) => {
        //        let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
        //        this.viewPOSPrint.show(filePath);
        //    });
        this._service.getHTMLPrintContent(this.id)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe((result) => {                
                this.showPrint(result, "", "", false, 2);
            });
    }

    isPay: boolean = false;
    paymentList: POSPaymentSummaryByPaymentMethodInput[] = [];
    paymentListCredit: POSStoreCreditPaymentInput[] = [];
    invoiceBalance: number;
    balance: number;
    exchangeRate: number;
    exchaneModel: CreateOrUpdateExchangeInput = new CreateOrUpdateExchangeInput();
    dispayCharge: number;
    loading: boolean;
    pay() {
        this.isPay = true;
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

    payMore(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.balance = this.model.multiCurrencyTotal - this.dispayCharge;
    }

    checkOut(paymentModel: POSPaymentSummaryByPaymentMethodInput) {
        this.save();
    }

    discard() {
        this.paymentListCredit = [];
        this.isPay = false;
        this.dispayCharge = this.model.multiCurrencyTotal - this.invoiceBalance;
        this.balance = this.invoiceBalance;
    }

    owe() {
        this.save();
    }

    private save(): void {

        if (this.paymentList.length == 0 && this.paymentListCredit.length == 0) return; 

        this.loading = true;

        let input = new POSPaymoreInput();
        input.id = this.id;
        input.receivePayments = this.paymentList;
        input.storeCreditPayments = this.paymentListCredit;
        input.date = moment(this.toUTCDate(new Date()));

        this._service.payMore(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                
                this.showPrint(result, "", "", false, 2);
                this.isPay = false;

                this.notify.info(this.l('SavedSuccessfully'));
            });
    }


}



