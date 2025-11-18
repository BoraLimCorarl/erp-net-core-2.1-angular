import { Component, Injector, OnInit, ViewChild, AfterContentChecked, ChangeDetectorRef, HostListener } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { FilterOption, FilterSactionComponent } from '../shared/filter-saction.component';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import {
    SaleOrderServiceProxy, GetSaleOrderListInput, EntityDtoOfGuid,
    CacheServiceProxy, CreateOrUpdateCache, GetListFindLockInput, GetListLockOutput, LockServiceProxy, 
    Status21,
    CardServiceProxy,
    GetListCardInput,
    CardStatus2,
    GetListCardExcelInput
} from '@shared/service-proxies/service-proxies';
import { CacheService } from '@app/main/shared/cache.service';
import * as _ from 'lodash';
import { Table } from 'primeng/table';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from 'ngx-bootstrap';
import { AppConsts } from '@shared/AppConsts';
import { NfcService } from '../shared/nfc.service';
import { CreateCardComponent } from './create-card.component';
import { UpdateCardComponent } from './update-card.component';
import { ViewCardComponent } from './view-card.component';
import { ImportExcelCardComponent } from './import-excel.component';

@Component({
    selector: 'app-cards',
    templateUrl: './card.component.html',
    styleUrls: ['./card.component.css'],
    animations: [appModuleAnimation()]
})
export class NewCardComponent extends PdfPreviewComponentBase implements OnInit, AfterContentChecked {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    createOrUpdateCache: CreateOrUpdateCache;
    cacheName = "card";
    filter: GetListCardInput;
    status = Array<Status21>();
    displayStatus: boolean = true;
    indexPage: number = 0;
    entity: EntityDtoOfGuid;
    displayCustomerFilter = true;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.customers.card.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.card.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.card.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.customers.card.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.customers.card.enable); 
    canDeactivate : boolean = this.permission.isGranted(PermissionName.tenant.customers.card.deactivate); 
    canImport : boolean = this.permission.isGranted(PermissionName.tenant.customers.card.import); 
    canExport : boolean = this.permission.isGranted(PermissionName.tenant.customers.card.export); 
    cardStatus : any;
    fromFilterSubmit: any;
    @ViewChild('uploadModal') uploadModal: ImportExcelCardComponent;
    tableWidth = {
        no: '50px',
        orderNo: '170px',       
        customer: '150px',    
        status: '120px',     
        action: '70px',
        descrition: '300px',
        tagBrand : '200px',
        tagId: '280px'
    };
    sidebar: number;
    display: boolean;
    index: number;
    id: any;

    transactionNo: string;
    permissionLockId: number;
    isConfirm: boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    constructor(injector: Injector,
        private _cardService: CardServiceProxy,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef ,
        private modalService: BsModalService) {
        super(injector);
        this.titleService.setTitle(this.l("Card") + this.corarlApp);
    }
    cache: any;
    @HostListener('window:resize', ['$event'])
    onResize() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.setMinHeightTable();
    }

    cardData: string = '';
    cardValue: string= '';
    ngOnInit() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList;
        this.filter = new GetListCardInput();
        this.createOrUpdateCache = new CreateOrUpdateCache(); 
        this.entity = new EntityDtoOfGuid();
        this.initPaginatorFromCache();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [5];
         
        // to do 
        // let inputField = document.getElementById('cardInput1');
        // if(inputField){
        //     inputField.addEventListener('keydown', (event) => this.handleInput(event));
        //     inputField.focus();  // Focus on the input field to capture smart card scans
        // }
       
    }

    // handleInput(event: KeyboardEvent) {
    //     let key = event.key;   
    //    if (/^[0-9a-zA-Z]$/.test(key) || key === 'Enter') {
    //       if (key !== 'Enter') {
    //         this.cardData += key; 
    //       } else {
         
    //         this.cardValue = this.cardData;
    //        this.cardData = '';
    //       }
    //     } else {     
    //       this.cardData = '';
    //       event.preventDefault();
    //     }
    //   }

    initPaginatorFromCache() {
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.paginator.rows = this.cache.paginator.rows;
            this.paginator.first = this.cache.paginator.first;
            this.primengTableHelper.defaultRecordsCountPerPage = this.cache.paginator.rows;
        }
    }

    ngAfterContentChecked() {
        this.cdref.detectChanges();
    }

    getLists(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.initList(event, isLoadMore);
        } else {
            this.initList(event, isLoadMore);
        }
    }

    private setDefaultValue(cache: any, IsFromCache: boolean) {
        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.customers = cache.customerList;   
        this.cardStatus = cache.cardStatus;        
        //update model component of filter saction by do manually 
        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");   
        this.filterSaction.updateModel("customerList", this.filter.customers);
        this.filterSaction.updateModel("cardStatus", this.cardStatus);      
    }
 
    private initList(event, isLoadMore = false) {
        this.setMinHeightTable();
        this._cardService.getList(
            this.cardStatus,
            this.filter.customers,
            this.filter.filter,     
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe((result) => {
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();
            this.display = false;
            
            if (isLoadMore) {
                //update paginator cache
                if (!this.cache) this.cache = { filter: this.filter };
                let cachePaginator = { rows: +this.paginator.rows, first: +this.paginator.first };
                this.cache.paginator = cachePaginator;
                this._cacheService.setCache(this.cacheName, this.cache);
            }
            else if (this.cache) {
                //select page number from cache
                this.paginator.totalRecords = result.totalCount;
                this.paginator.first = this.cache.paginator.first;
            }
        });
       
    }
    
    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.cardNumber),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._cardService.disable(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getLists();
                    });
                }
            }
        );
    }

    enable(params: any, index: number): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.cardNumber),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._cardService.enable(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = true;
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getLists();
                    });
                }
            }
        );
    }
    deactivate(params: any, index: number): void {
        this.message.confirm(
            this.l('DeactivateWarningMessage', params.cardNumber),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._cardService.deactivate(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].isActive = true;
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getLists();
                    });
                }
            }
        );
    }
    delete(params: any, index: number): void {
        this.id = params.id;
        this.transactionNo = params.cardNumber;
        this.index = index;
        this.confirmModal.show(params);
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._cardService.delete(this.id)
        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
        .subscribe(() => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.primengTableHelper.records.splice(this.index, 1);
            this.paginator.changePage(this.paginator.getPage());
        });
    }
 

    confirm(params: any) {    
        this.removeData();
    }
    filterSubmit(params: FilterOption) {   
        this.filter.filter = params.filter;     
        this.filter.customers = params.customerList;
        this.fromFilterSubmit = true;
        this.cardStatus = params.cardStatus;
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);
        
        this.getLists();
    }

    
    create() {
        let modalRef = this.modalService.show(
            CreateCardComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {                   
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {                
                this.getLists();       
        });
    }
    update(param: any, index : number) {
        let modalRef = this.modalService.show(
            UpdateCardComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {   
                    id: param.id,                
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {         
            setTimeout(() => {
                this.getLists();
            }, 10);
        });
    }

    view(param: any, index : number) {
        let modalRef = this.modalService.show(
            ViewCardComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                initialState: {   
                    id: param.id,                
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((x: any) => {                 
        });
    }

    importExcel() {
        var fiter = GetListCardExcelInput.fromJS({                    
                filter  : this.filter.filter,
                cardStatus : this.cardStatus, 
                customers : this.filter.customers,                          
        });
        this.uploadModal.show(fiter);
    }

}
