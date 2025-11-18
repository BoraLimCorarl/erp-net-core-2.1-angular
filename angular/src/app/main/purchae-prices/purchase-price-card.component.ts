import { Component, OnInit, AfterViewInit, ViewChild, Injector, ViewEncapsulation, Output, EventEmitter, HostListener } from '@angular/core';
import { AngularEditorConfig } from '@node_modules/@kolkov/angular-editor';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DefaultTemplateOutput, InvoiceTemplateDto, CreatePurchasePriceInput, PurchasePriceDetail, CreatePurchasePriceItemInput, GetItemListInputFind, ItemGetListOutput, ItemSummaryDetailOutput, ItemServiceProxy, PurchasePriceServiceProxy, GetPurchasePriceInput, GetDetailPurchasePriceOutput, GetSummanryPurchasePriceOutput, CreateOrUpdateCache, UpdatePurchasePriceInput, GetDetailPurchasePriceItemOutput, GetPurchasePriceDetail } from '@shared/service-proxies/service-proxies';
import { finalize } from '@node_modules/rxjs/operators';
import { AppConsts } from '../../../shared/AppConsts';
import { PermissionName } from '../../shared/common/auth/permission-name.component';
import { FilterSactionComponent, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { SwitchViewItemComponent } from '../item-prices/switch-view -item/switch-view-item.component';
import { NgForm } from '@angular/forms';
import { CacheService } from '../shared/cache.service';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { SelectVendorDialogComponent } from './select-vendor-dialog.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
export interface TemplateOption {
    pageSize: PageSize;
    detailColumns: FieldProperty[];
}

export interface PageSize {
    name: string;
    height: number;
    width: number;
    margin: number;
    unit: string;
}

export interface FieldProperty {
    field: string;
    visible: boolean;
}

@Component({
    selector: 'app-purchase-price-card',
    templateUrl: './purchase-price-card.component.html',
    styleUrls: ['./purchase-price-card.component.css'],
    animations: [appModuleAnimation()],
    encapsulation: ViewEncapsulation.None
})
export class PurchasePriceCardComponent extends AppComponentBase implements OnInit, AfterViewInit {

    skipCount: number = 0;
    isActive: boolean | undefined;
    keyword: string | undefined;
    templateType: number | undefined;
    templateList: GetSummanryPurchasePriceOutput[] = [];
    listTemplateTypes: any[];
    locationIds: string;
    display: boolean;
    selectedModel: GetDetailPurchasePriceOutput;
    templateTypes: any[];
    selectedSaleTypes: any[];
    @ViewChild('filterSaction') filterSaction: FilterSactionComponent;
    templateHtml: string;


    isLoading: boolean;
    isEditing: boolean = false;
    isCreate: boolean = true;
    isView: boolean = false;
    canCreate: boolean = this.isGranted(PermissionName.tenant.vendors.purchasePrices.create);
    canEdit: boolean = this.isGranted(PermissionName.tenant.vendors.purchasePrices.update);
    canDelete: boolean = this.isGranted(PermissionName.tenant.vendors.purchasePrices.delete);
    canEnable: boolean = this.isGranted(PermissionName.tenant.vendors.purchasePrices.getDetail);
    canExport: boolean = this.isGranted(PermissionName.tenant.vendors.purchasePrices.export);

    inputModel: CreatePurchasePriceInput = new CreatePurchasePriceInput();
    isSubmitted = false;
    currencyIds: Array<number> = [];
    priceItems: PurchasePriceDetail[] = [];
    priceItemEdit: GetPurchasePriceDetail[] = [];
    @ViewChild('switchViewItemComponent') switchViewItemComponent: SwitchViewItemComponent;
    itemObj: any;
    itemId: string;
    saving: boolean;
    locations: any;
    sidebar: number;
    filter: GetPurchasePriceInput = new GetPurchasePriceInput();
    filterCreate: GetItemListInputFind = new GetItemListInputFind();
    cache: any;
    createOrUpdateCache: CreateOrUpdateCache;
    id: string;
    cacheName = "item-list-price-card";
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('dataTable') dataTable1: Table;
    @ViewChild('paginator') paginator: Paginator;
    model: GetDetailPurchasePriceOutput = new GetDetailPurchasePriceOutput();
    modelEdit: UpdatePurchasePriceInput;
    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _purchasePriceService: PurchasePriceServiceProxy,
        private _cacheService: CacheService,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    ngOnInit() {
        this.filter = new GetPurchasePriceInput();
        this.initVariable();
        this.createOrUpdateCache = new CreateOrUpdateCache();



    }



    @HostListener('window:resize', ['$event'])
    onResize(event) {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 170;

    }


    protected initVariable() {
        this.sidebar = window.innerHeight - this.defaultMinHeightSidebar;
        this.innerHeight = window.innerHeight - this.defaultMaxHeightList - 170;
        this.inputModel = new CreatePurchasePriceInput();
        this.inputModel.locationId = this.appSession.tenant.locationId;
        this.locationIds = String(this.inputModel.locationId);

        this.locations = [this.locationIds];

        this.currencyIds = [this.appSession.tenant.currency.id];
        this.priceItems = [];
        let obj = PurchasePriceDetail.fromJS({
            currencyId: this.appSession.tenant.currency.id,
            price: 0,
            currencyCode: this.appSession.tenant.currency.code,
        });
        this.priceItems.push(obj);
        this.inputModel.purchasePriceItems = [];
        this.filterCreate = new GetItemListInputFind();
        this.model = new GetDetailPurchasePriceOutput();
        this.model.purchasePriceItems = [];
        this.modelEdit = new UpdatePurchasePriceInput();
        this.modelEdit.purchasePriceItems = [];


    }

    protected curencyChange(params) {


        if (this.isCreate) {
            let newPrices = [];

            this.inputModel.purchasePriceItems.map(t => {
                t.prices = t.prices == undefined ? [] : t.prices;
                this.priceItems = [];
                let priceItem = PurchasePriceDetail.fromJS({
                    currencyId: params.value,
                    currencyCode: params.label,
                    price: 0

                });
                t.prices.push(priceItem);
                newPrices = t.prices;
                newPrices.map(t => {
                    let obj = PurchasePriceDetail.fromJS({
                        currencyId: t.currencyId,
                        currencyCode: t.currencyCode,
                        price: 0,
                    });
                    this.priceItems.push(obj);
                });
            });


            if (this.inputModel.purchasePriceItems.length == 0) {
                let obj = PurchasePriceDetail.fromJS({
                    currencyCode: params.label,
                    currencyId: params.value,
                    price: 0,
                });
                this.priceItems.push(obj);
            }

        } else {
            let newPrices = [];
            this.model.purchasePriceItems.map(t => {
                t.getPriceDetail = t.getPriceDetail == undefined ? [] : t.getPriceDetail;
                this.priceItemEdit = [];
                let priceItem = GetPurchasePriceDetail.fromJS({
                    currencyId: params.value,
                    currencyCode: params.label,
                    price: 0

                });
                t.getPriceDetail.push(priceItem);
                newPrices = t.getPriceDetail;
                newPrices.map(t => {
                    let obj = GetPurchasePriceDetail.fromJS({
                        currencyId: t.currencyId,
                        currencyCode: t.currencyCode,
                        price: 0,
                    });
                    this.priceItemEdit.push(obj);
                });
            });


            if (this.model.purchasePriceItems.length == 0) {
                let obj = GetPurchasePriceDetail.fromJS({
                    currencyCode: params.label,
                    currencyId: params.value,
                    price: 0,
                });
                this.priceItemEdit.push(obj);
            }
        }
    }

    protected onRemmveCurrency(params) {

        if (this.isCreate) {
            this.inputModel.purchasePriceItems = this.inputModel.purchasePriceItems.map(t => {
                let index = t.prices.findIndex(t => t.currencyId == params.value.value);
                t.prices.splice(index, 1);
                // this.priceItems = t.prices;
                return t;

            });
            if (this.inputModel.purchasePriceItems.length == 0) {
                let index = this.priceItems.findIndex(t => t.currencyId == params.value.value);
                this.priceItems.splice(index, 1);
            } else {
                this.inputModel.purchasePriceItems.map(t => { this.priceItems = t.prices });
            }
        }
        else {
            this.model.purchasePriceItems = this.model.purchasePriceItems.map(t => {
                let index = t.getPriceDetail.findIndex(t => t.currencyId == params.value.value);
                t.getPriceDetail.splice(index, 1);
                return t;

            });

            if (this.model.purchasePriceItems.length == 0) {
                let index = this.priceItemEdit.findIndex(t => t.currencyId == params.value.value);
                this.priceItemEdit.splice(index, 1);
            } else {
                this.model.purchasePriceItems.map(t => { this.priceItemEdit = t.getPriceDetail });
            }
        }

    }

    tempItems: any[];
    filterSubmit(keyword: string): void {

        if (this.isCreate) {
            if (keyword != undefined && keyword != "") {
                this.tempItems = this.inputModel.purchasePriceItems.filter(s => s.itemName.toLowerCase().indexOf(keyword.toLowerCase()) >= 0);
            }
            else {
                this.tempItems = this.inputModel.purchasePriceItems;
            }
        } else {

            if (keyword != undefined && keyword != "") {
                this.tempItems = this.model.purchasePriceItems.filter(s => s.itemName.toLowerCase().indexOf(keyword.toLowerCase()) >= 0 || s.itemCode.toLowerCase().indexOf(keyword.toLowerCase()) >= 0);
            }
            else {
                this.tempItems = this.model.purchasePriceItems;
            }
        }


    }


    filterSubmitList(params: IOptionFilter): void {
        this.filter.filter = params.filter;
        this.filter.locations = params.locations;
        this.filter.items = params.ItemList;
        this.filter.vendors = params.vendorList;
        this.primengTableHelper.isLoading = true;
        //reset paginator to 0 when submit
        this.paginator.first = 0;
        let cachePaginator = { rows: +this.paginator.rows, first: this.paginator.first };
        let cacheObj = { filter: params, paginator: cachePaginator };
        this._cacheService.setCache(this.cacheName, cacheObj);

        this.getList();
    }


    protected switchViewReceipt() {
        this.switchViewItemComponent.show();
    }

    addItemSwitch(params: ItemGetListOutput[]) {
        if (!params || params.length == 0) {
            return;
        }
        for (var i of params) {
            let obj = ItemGetListOutput.fromJS({
                id: i.id,
                itemCode: i.itemCode,
                itemName: i.itemName,
            });
            this.addItem(obj);
        }
    }

    addItem(params: ItemGetListOutput) {

        if (this.isCreate) {
            if (!params) return;
            let priceItems = Object.assign([], this.priceItems.map(t => {
                t.price = 0;
                return t;
            }));

            let obj = CreatePurchasePriceItemInput.fromJS({
                id: null,
                itemId: params.id,
                prices: priceItems,
                itemName: params.itemCode + "-" + params.itemName,
                item: ItemSummaryDetailOutput.fromJS({
                    id: params.id,
                    itemName: params.itemName,
                    itemCode: params.itemCode,
                }),

            });
            let existing = this.checkIfExist(this.inputModel.purchasePriceItems, "itemId", params.id);
            if (!existing.bool) {
                this.inputModel.purchasePriceItems.push(obj);
            }
            this.itemId = null;
            this.itemObj = null;
        }
        else {
            if (!params) return;
            let priceItems = Object.assign([], this.priceItemEdit.map(t => {
                t.price = 0;
                t.id = null;
                return t;
            }));

            let obj = GetDetailPurchasePriceItemOutput.fromJS({
                id: null,
                itemId: params.id,
                getPriceDetail: priceItems,
                itemName: params.itemName,
                itemCode: params.itemCode,
                item: ItemSummaryDetailOutput.fromJS({
                    id: params.id,
                    itemName: params.itemName,
                    itemCode: params.itemCode,
                }),

            });
            let existing = this.checkIfExist(this.model.purchasePriceItems, "itemId", params.id);
            if (!existing.bool) {
                this.model.purchasePriceItems.push(obj);
            }
            this.itemId = null;
            this.itemObj = null;
        }

    }

    addAllItem() {
        this.filter.maxResultCount = 1000;
        this._itemService.find(this.filterCreate)
            .subscribe((result) => {
                result.items.map(x => {
                    let item = ItemGetListOutput.fromJS({
                        id: x.id,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                    });
                    this.addItem(item);
                });

            });
    }


    deleteAllItem() {
        this.inputModel.purchasePriceItems = [];
        this.tempItems = [];
        this.filter.filter = undefined;
        this.model.purchasePriceItems = [];
        //this.priceItems = [];

    }


    deleteItem(item: any) {
        if (this.isCreate) {
            let index = this.inputModel.purchasePriceItems.indexOf(item);
            this.inputModel.purchasePriceItems.splice(index, 1);
            if (this.filter.filter) this.filterSubmit(this.filter.filter);
        }
        else {
            let index = this.model.purchasePriceItems.indexOf(item);
            this.model.purchasePriceItems.splice(index, 1);
            if (this.filter.filter) this.filterSubmit(this.filter.filter);
        }
    }

    insertItem(record, i) {

        if (this.isCreate) {
            let obj = CreatePurchasePriceItemInput.fromJS(record);
            obj.prices = obj.prices.map(t => { t.id = undefined; return t; });
            obj.vendorId = undefined;
            obj.vendorName = '';
            this.inputModel.purchasePriceItems.splice(i + 1, 0, obj);
            if (this.filter.filter) this.filterSubmit(this.filter.filter);
        }
        else {
            let obj = GetDetailPurchasePriceItemOutput.fromJS(record);
            obj.getPriceDetail = obj.getPriceDetail.map(t => { t.id = undefined; return t; });
            obj.vendorId = undefined;
            obj.vendorName = '';
            this.model.purchasePriceItems.splice(i + 1, 0, obj);
            if (this.filter.filter) this.filterSubmit(this.filter.filter);
        }
    }

    selectVendor(record) {
        let modalRef = this.modalService.show(
            SelectVendorDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-sm',
                initialState: {
                    selectedModel: record.vendorId,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result) => {
            if (result) {
                record.vendorId = result.value;
                record.vendorName = result.obj.vendorName;
            }
        });
    }

    onSubmit(form: NgForm) {
        this.isSubmitted = true;

        if (this.isCreate) {
            if (form.valid && this.inputModel.purchasePriceItems.length > 0 && this.currencyIds.length > 0) {
                this.saveCreate(form);
            }
        }
        else {
            if (form.valid && this.model.purchasePriceItems.length > 0 && this.currencyIds.length > 0) {
                this.saveEdit(form);
            }
        }

    }

    protected saveCreate(form): void {
        this.saving = true;
        this.inputModel.locationId = Number(this.locationIds);
        this.isLoading = true;
        this._purchasePriceService.create(this.inputModel)
            .pipe(finalize(() => { this.saving = false; this.isLoading = false; }))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.reset(form);
                this.getList();
            });
    }

    private saveEdit(form): void {
        this.saving = true;
        this.modelEdit.id = this.id;
        this.modelEdit.locationId = Number(this.locationIds);
        this.modelEdit.specificVendor = this.model.specificVendor;
        this.modelEdit.purchasePriceItems = [];
        this.model.purchasePriceItems.map(t => {
            let obj = CreatePurchasePriceItemInput.fromJS({
                prices: t.getPriceDetail,
                itemId: t.itemId,
                itemName: t.itemName,
                vendorId: t.vendorId,
                vendorName: t.vendorName,
            });

            this.modelEdit.purchasePriceItems.push(obj);
        });
        this._purchasePriceService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.reset(form);
                this.getList();
                this.isLoading = false;
            });
    }


    protected reset(form: NgForm) {
        form.reset();
        this.priceItems = [];
        this.inputModel = new CreatePurchasePriceInput();
        this.inputModel.purchasePriceItems = Array<CreatePurchasePriceItemInput>();
        this.isSubmitted = false;
        this.isView = false;
        this.isCreate = true;
        this.isEditing = false;
        this.locations = [this.locationIds];
        this.currencyIds = [this.appSession.tenant.currency.id];
        this.selectedModel = new GetDetailPurchasePriceOutput();
        let obj = PurchasePriceDetail.fromJS({
            currencyId: this.appSession.tenant.currency.id,
            price: 0,
            currencyCode: this.appSession.tenant.currency.code,
        });
        this.priceItems.push(obj);
    }

    protected close(): void {

        this.selectedModel = new GetDetailPurchasePriceOutput();
        this.priceItems = [];
        this.isView = false;
        this.isCreate = true;
        this.isEditing = false;
        this.locations = [this.locationIds];
        this.currencyIds = [this.appSession.tenant.currency.id];
        this.selectedModel = new GetDetailPurchasePriceOutput();
        let obj = PurchasePriceDetail.fromJS({
            currencyId: this.appSession.tenant.currency.id,
            price: 0,
            currencyCode: this.appSession.tenant.currency.code,
        });
        this.priceItems.push(obj);

    }

    onPageChange(event: any) {
        this.maxResultCount = event.rows;
        this.skipCount = event.first;
        this.getList();
    }


    protected setDefaultValue(cache: any, IsFromCache: boolean) {

        this.filter.filter = cache.filter && IsFromCache ? cache.filter : "";
        this.filter.items = cache.ItemList;
        this.filter.locations = cache.locations;

        this.filterSaction.updateModel("filter", IsFromCache ? this.filter.filter : "");
        // this.filterSaction.updateModel("ItemList", this.filter.items);
        this.filterSaction.updateModel("locations", this.filter.locations);
    }

    getList(event?: LazyLoadEvent, isLoadMore = false): void {
        this.primengTableHelper.showLoadingIndicator();
        this.filter.sorting = undefined;
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.skipCount = this.skipCount;
        this.cache = this._cacheService.getCache(this.cacheName);
        if (this.cache) {
            this.setDefaultValue(this.cache.filter, true);
            this.refreshList(event, isLoadMore);
        } else {
            this.refreshList(event, isLoadMore);
        }
    }

    protected refreshList(event?: LazyLoadEvent, isLoadMore = false) {
        // this.setMinHeightTable();
        this._purchasePriceService.getList(this.filter.items,
            this.filter.curencys,
            this.filter.locations,
            this.filter.vendors,
            this.filter.filter,
            undefined,
            this.maxResultCount,
            this.skipCount).subscribe((result) => {
                this.templateList = result.items;
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.display = false;
            });
    }

    ngAfterViewInit() {
        this.getList();
    }


    onSummaryChange() {

    }
    onDetailChange() {

    }
    onDetailColumnsChange(col: FieldProperty) {

    }









    getDefaultTemplate(template: DefaultTemplateOutput, call_back: (html: string) => void) {

    }

    private toDocument(html: string): Document { return new DOMParser().parseFromString(html, "text/html"); }
    private toHtml(doc: Document): string { return doc.documentElement.outerHTML; }

    private insertAtCaret(value: string | HTMLElement) {

        if (!value || value === '' || value === '-1') return;

        if (typeof value === 'string') {
            document.execCommand("insertText", true, value);
        }
        else {
            document.execCommand("insertHTML", true, value.outerHTML);
        }

    }




    cancel() {
        this.selectedModel = undefined;
    }



    enableTemplate(template: GetDetailPurchasePriceOutput) {
        this.selectedModel = template;


    }

    disableTemplate(template: InvoiceTemplateDto) {

    }

    deleteTemplate(template: GetDetailPurchasePriceOutput, from: NgForm) {
        this.selectedModel = template;
        this.message.confirm(this.l("AreYouSureTo", this.l("Delete")), this.l("Delete"), result => {
            if (result) {
                this.isLoading = true;
                this._purchasePriceService.delete(template.id)
                    .pipe(finalize(() => { this.isLoading = false; }))
                    .subscribe(result => {
                        this.notify.success("SavedSuccessfully");
                        this.getList();
                        this.close();
                        this.selectedModel = undefined;
                    });
            }
        });
    }

    createPurchasePrice() {
        this.selectedModel = new GetDetailPurchasePriceOutput();
        this.isView = false;
        this.isCreate = true;
        this.isEditing = false;
        this.id = null;
        this.locations = [this.locationIds];
        this.currencyIds = [this.appSession.tenant.currency.id];
        this.tempItems = [];
    }

    editTemplate(template: GetDetailPurchasePriceOutput) {
        this.selectedModel = template;
        this.tempItems = [];
        this.model = new GetDetailPurchasePriceOutput();
        this.model.purchasePriceItems = [];
        this.isEditing = true;
        this.isView = false;
        this.isCreate = false;
        this.isLoadMore = true;
        this._purchasePriceService.getDetail(template.id)
            .pipe(finalize(() => this.isLoadMore = false))
            .subscribe(x => {
                this.model = x;
                this.id = x.id;
                this.model.locationId = x.locationId;
                this.locationIds = String(x.locationId);
                this.currencyIds = [];
                for (let i of x.purchasePriceItems) {
                    i.getPriceDetail.map(a => {
                        this.currencyIds = [...this.currencyIds, a.currencyId];
                    });
                    break;
                }
                this.model.purchasePriceItems = x.purchasePriceItems.map(g => {
                    let obj = GetDetailPurchasePriceItemOutput.fromJS({
                        itemId: g.itemId,
                        itemName: g.itemName,
                        itemCode: g.itemCode,
                        vendorId: g.vendorId,
                        vendorName: g.vendorName,
                        getPriceDetail: g.getPriceDetail.map(t => {
                            this.priceItemEdit = g.getPriceDetail;
                            let pdobj = GetPurchasePriceDetail.fromJS({
                                currencyCode: t.currencyCode,
                                currencyId: t.currencyId,
                                price: t.price,
                                id: t.id,
                            });
                            return pdobj;
                        }),
                    });

                    return obj;
                });
            });
    }
    locationChange(params) {
        this.locationIds = params.id;
    }
    viewTemplate(template: GetDetailPurchasePriceOutput) {
        this.model = new GetDetailPurchasePriceOutput();
        this.model.purchasePriceItems = [];
        this.isCreate = false;
        this.isEditing = false;
        this.isView = true;
        this.isLoading = true;
        this.selectedModel = template;
        this.getDetail(template.id, result => {
            this.model = result;
            this.isLoading = false;
        });
    }

    private getDetail(templateId: string, onSuccess?: (result: GetDetailPurchasePriceOutput) => void) {
        this.isLoading = true;
        this._purchasePriceService.getDetail(templateId)
            .pipe(finalize(() => { this.isLoading = false; }))
            .subscribe(result => {
                if (onSuccess) onSuccess(result);
            });
    }
    downloadTemplate(template: GetDetailPurchasePriceOutput) {
        if (template.id == null || template.id == undefined) return;
        this._purchasePriceService.exportExcel(template.id)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

}
