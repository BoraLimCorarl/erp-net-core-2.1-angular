import { Component, Injector, Input, ViewChild, HostListener, OnInit, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, EntityDtoOfGuid, GetItemTypeListInput, GetItemListInputFind, POSServiceProxy, GetItemListInputPOSFind, POSGetListOutput,  } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ModalDirective } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Component({
    selector: 'view-popup-unpaid-invoice',
    templateUrl: './view-popup-unpaid-invoice.component.html',
    styleUrls: ['./view-popup-unpaid-invoice.component.css'],
    animations: [appModuleAnimation()]
})
    
export class ViewPopupUnpaidInvoiceComponent extends AppComponentBase implements OnInit {

    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() disableToDate: boolean = false;
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @Output() customerSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() modalAdd: EventEmitter<any> = new EventEmitter<any>();
      
    canView: boolean = this.permission.isGranted(PermissionName.tenant.pos.detail);
    @ViewChild('ViewPopupUnpaidInvoiceModal') modal: ModalDirective;
    isItem: boolean = true;
    listcounts: number;
    display: boolean = false;
    userId :number;
    filter: GetItemListInputPOSFind;
    posList : POSGetListOutput[] = [] ;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    loading: boolean = false;
    indexPage: number = 0;
    sidebar: number;
    isAuto: boolean = false;
    innerHeightAdd : number;
    constructor(injector: Injector,
        private _posService: POSServiceProxy) {
        super(injector);
    }
    ngOnInit() {

        this.primengTableHelper.isLoading = true;
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputPOSFind();
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
        this.innerHeightAdd = this.innerHeight;
        //this.filter.locations = [this.appSession.tenant.defaultUserLocationId];
        this.userId = this.appSession.userId;

       
    
    }
    onShown(){
        
    }

    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
        this.innerHeightAdd = this.innerHeight;
        this.setMinHeightTable();
    }

    public show(locationId? : number) {
        this.display = true;
        this.filter =  new GetItemListInputPOSFind(); 
        this.filter.locations = [locationId];
        this.modal.show();
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList);
        this.innerHeightAdd = this.innerHeight;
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
        // this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        // this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 140;
        this.modalAdd.emit(params);
       // this.setMinHeightTable();
        this.display = false;
        this.modal.hide();
        this.reset(form);
    }

    private reset(form: NgForm) {
        form.reset();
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
        this.setMinHeightTable();
        this._posService.getUnpaidInvoice(
            [this.userId],    
            this.filter.locations,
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
                     this.posList = result.items;
                     console.log(this.posList);
                });

               
            });
    }
     

}



