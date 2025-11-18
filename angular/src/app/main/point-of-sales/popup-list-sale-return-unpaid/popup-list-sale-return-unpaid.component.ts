import { Component, Injector, Input, ViewChild, HostListener, OnInit, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EntityDtoOfGuid, GetListInvoiceInput, InvoiceSaleServiceProxy, GetListInvoiceOutput, CustomerCreditServiceProxy, PaidStatus5, Status9, Type5, Status8,  } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'popup-list-sale-return-unpaid',
    templateUrl: './popup-list-sale-return-unpaid.component.html',
    styleUrls: ['./popup-list-sale-return-unpaid.component.css'],
    animations: [appModuleAnimation()]
})
    
export class PopUpSaleReturnUnPaidComponent extends AppComponentBase implements OnInit {

    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() disableToDate: boolean = false;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @Output() customerSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() modalAdd: EventEmitter<any> = new EventEmitter<any>();
      
    canView: boolean = this.permission.isGranted(PermissionName.tenant.pos.detail);
    @ViewChild('ViewPopupPointOfSaleModal') modal: ModalDirective;
    isItem: boolean = true;
    listcounts: number;
    customers : number;
    display: boolean = false;
    userId :number;
    filter: GetListInvoiceInput;
    saleReturnList : GetListInvoiceOutput[] = [] ;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    loading: boolean = false;
    indexPage: number = 0;
    sidebar: number;
    isAuto: boolean = false;
    status : Array<Status9> = [];
    paidStatus : Array<PaidStatus5> = [];
    type :Array<Type5> = [];
    multiCurrencyCode : string;
    id :string;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    updateSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.updateSaleReturn);
    deleteVoideSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.deleteVoideSaleReturn);
    viewSaleReturn:  boolean = this.permission.isGranted(PermissionName.tenant.pos.viewSaleReturn);
  
    tableWidth = {
        no: '40px',
        date: '100px',
       
        transactionNo: '160px',
        customer: '150px',
        total: '130px',
        openBalance: '130px',      
        user: '110px',
        status: '100px',
        location: '100px',
        action: '40px'
    };
    constructor(injector: Injector,
        private _saleReturnService: InvoiceSaleServiceProxy,
        private _customerCreditService:CustomerCreditServiceProxy) {
        super(injector);
    }
    ngOnInit() {

        this.primengTableHelper.isLoading = true;
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetListInvoiceInput();
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
       // this.filter.locations = [this.appSession.tenant.defaultUserLocationId];
        this.userId = this.appSession.userId;
        this.multiCurrencyCode = this.appSession.tenant.posCurrencyId != null ? this.appSession.tenant.posCurrency.code : this.appSession.tenant.currency.code;

       
    
    }
    onShown(){
        
    }

    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
        this.setMinHeightTable();
    }

    public show(locationId? : number,customerId? : string) {
      
        this.display = true;
        this.filter =  new GetListInvoiceInput(); 
        this.filter.locations = [locationId];
        this.filter.customers= [customerId];
        this.filter.fromDate = moment("1970-01-01");
        this.filter.toDate  = moment();
        this.modal.show();
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
        this.setMinHeightTable();
        this.refreshList();
       
    }
    
    nameValue(params: Array<any>): string {
        let name = "";
        for (let i = 0; i <= params.length; i++) {
            if (i >= 1) {
                name += params[i] ? params[i] : "";
                if (i < params.length) {
                    name += ", ";
                }
            }

        }
        return name;
    }
    close(form: NgForm): void {
        this.setMinHeightTable();
        this.display = false;
        this.modal.hide();
        this.reset(form);
    }
    close1(form: NgForm,params): void {
        this.modalAdd.emit(params);
        this.display = false;
        this.modal.hide();
        this.reset(form);
    }

    private reset(form: NgForm) {
        form.reset();
    }
    delete(params: any, index: number): void {
        this.id = params.id;
        this.confirmModal.show();
    }
    private reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }
    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._customerCreditService.delete(false, 0, this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.reloadPage();
                abp.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    getLists(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        if(this.primengTableHelper != null || this.primengTableHelper != undefined){
            
            this.filter.sorting = this.primengTableHelper.getSorting(this.dataTable);
            this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
            this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
       
        }
            this.refreshList(event);

    }
    private refreshList(event?: LazyLoadEvent) {
        this._saleReturnService.getListSaleReturnUpaid(
            this.filter.fromDate,
            this.filter.toDate,
            null,
            this.filter.customers,
            null,
            [this.userId],  
            null,
            this.paidStatus,
            this.status,
            this.type,
            this.filter.transactionSaleType,
            this.filter.locations,
            this.filter.customerTypes,
            this.filter.classIds,
            this.filter.filter,
            this.filter.sorting,
            this.filter.maxResultCount,
            this.filter.skipCount
            )
            .subscribe((result) => {
                this.primengTableHelper.records = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
                result.items.map(x => {   
                     this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                     this.primengTableHelper.records = result.items;
                     this.saleReturnList = result.items;
                     console.log(this.saleReturnList);
                });

               
            });
    }
     

}



