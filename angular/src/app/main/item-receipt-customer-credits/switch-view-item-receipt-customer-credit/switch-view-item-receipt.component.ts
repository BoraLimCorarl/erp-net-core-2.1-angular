import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInput, EntityDtoOfGuid, ItemGetListOutput, VendorCreditServiceProxy, ReportOutput, CollumnOutput, GetItemTypeListInput, PropertyServiceProxy, PropertyOutput, TwoFactorLoginSettingsEditDto, ItemTypeDetailOutput, GetListPropertyFilter, ItemIssueVendorCreditServiceProxy, GetListItemReceiptInput, ItemReceiptServiceProxy, GetItemListInputFind, ItemIssueServiceProxy, ItemReceiptCustomerCreditServiceProxy, CustomerCreditServiceProxy, FilterType2, FilterType, BatchNoItemOutput } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { strict } from 'assert';

@Component({
    selector: 'switch-view-item-receipt',
    templateUrl: './switch-view-item-receipt.component.html',
    styleUrls: ['../../point-of-sales/point-of-sale.component.css'],
    animations: [appModuleAnimation()]
})

export class SwitchViewItemReceiptComponent extends GalleryComponentBase implements OnInit {

    @Output() submitChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() disableToDate: boolean = false;
    @Input() toDate: Date = new Date();
    @Input() fromDate: Date = new Date();
    @Input() disableFromDate: boolean = false;
    @Input() hideAsOfSelectDate: boolean = false;
    @Input() displayAsOfSelectDate: boolean = false;
    @Input() selectDefaultDateName: string;
    dateLists: Array<any>;
    itemLists: Array<any> = [];
    itemListsFromNone: Array<any> = [];
    itemListsReceiptIssues: Array<any> = [];
    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;

    @ViewChild('paginatorFilterItem') paginatorFilterItem: Paginator;
    @ViewChild('dataTableFilterItem') dataTableFilterItem: Table;

    @ViewChild('dataTableItemIssue') dataTableItemIssue: Table;
    @ViewChild('paginatorItemIssue') paginatorItemIssue: Paginator;
    @Output() customerSelectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() modalAdd: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('paginatorItemReceipt') paginatorItemReceipt: Paginator;
    @ViewChild('dataTableItemReceipt') dataTableItemReceipt: Table;
    properties: Array<any> = [];
    issueFilter: Array<any> = [];
    isItem: boolean = true;
    itemIssuevendorcreditId: string;
    listcounts: number;
    cardcounts: number;
    display: boolean = false;
    moreSetting: boolean = false;
    moreSettingIssue: boolean = false;
    receiveFrom: number;
    filter: GetItemListInputFind;
    filterItemIssueReceiptCredit: GetListItemReceiptInput;
    listItemIssues: Array<any> = [];
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;
    innerHeightListNoneItem: number = 0;
    card: boolean = true;
    model: FilterOption;
    loading: boolean = false;
    indexPage: number = 0;
    IsCheck: boolean = false;
    IsReceiveFrom: boolean = false;
    sidebar: number;
    propertyValueId: any;
    AddFilter: string;
    AddFilterIssue: string;
    totalCountIssue: number = 0;
    itemTypeInput: GetItemTypeListInput;
    isAuto: boolean = false;
    exceptId: string = "";
    itemListHeight: number;
    filterItemListIssue: Array<any> = [];
    innerHeightCardItem: number = 0;
    innerHeightListItemIssue: number;
    selectedItemIssueItems: any[] = [];
    selectedItemNones: any[] = [];
    selectedItemFilterIssueReceipt: any[] = [];
    useBatchNo = this.appSession.tenant.useBatchNo;
    tableWidth = {
        no: '40px',
        itemCode: '160px',
        itemName: '200px',
        batchNo: '200px',
        orderReference: '180px',
        itemType: '150px',
        costPrice: '160px',
        salePrice: '160px',
        status: '100px',
        action: '100px',
        issueNO: '150px',
    };
    colsCss = "col-md-7";
    background_color = "#ffffff";

    blankItemImageUrl: string = './assets/images/blank-item.png';

    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _itemPropertyService: PropertyServiceProxy,
        private _itemIssueSaleService: ItemIssueServiceProxy,
        private _customerCreditService: CustomerCreditServiceProxy) {
        super(injector);
    }

    AdvFlter(params: number) {
        if (params == 1) {
            this.AddFilter = "LessSettings"
        } else {
            this.AddFilter = "MoreSettings";
        }
        this.updateHeightContainer();
        this.updateHeightContainerMulti();
    }
    AdvFlterAdvFlterIssue(params: number) {
        if (params == 1) {
            this.AddFilterIssue = "LessSettingsIssue"
        } else {
            this.AddFilterIssue = "MoreSettingsIssue";
        }
        this.updateHeightContainer();
        this.updateHeightContainerMulti();
    }

    ngOnInit() {

        this.issueFilter = [
            {
                isCheck: false,
                title: this.l("Date"),
                name: "Date",

            },
            {
                isCheck: true,
                title: this.l("IsItem"),
                name: "IsItem",


            },
            {
                isCheck: true,
                title: this.l("Location"),
                name: "Location",

            },
            {
                isCheck: false,
                title: this.l("Lot"),
                name: "Lot",
            },

            {
                isCheck: true,
                title: this.l("Customer"),
                name: "Customer",

            },
        ];
        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputFind();
        this.AddFilter = "LessSettings";
        this.AddFilterIssue = "LessSettingsIssue";
        this.filterItemIssueReceiptCredit = new GetListItemReceiptInput();
        this.filterItemIssueReceiptCredit.items = this.filterItemListIssue;
        this.listItemIssues = [];
        this.selectDefaultDateName = 'asOf';
        this.selectDate({ value: this.selectDefaultDateName });

        //Set view height
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.innerHeightListItem = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.innerHeightListItemIssue = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.innerHeightCardItem = window.innerHeight - (this.defaultMaxHeightList + 40) + 80;
        this.innerHeightListNoneItem = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 140;

        //this.filter.itemTypes = ;
        this.getItemProperties();
        this.model.fromDate = this.fromDate ? this.fromDate : new Date();
        this.model.toDate = this.toDate ? this.toDate : new Date();
        this.initDateRange();
        this.model.fromDate = new Date(this.fromDate);
        this.model.toDate = new Date(this.toDate);
        this.changeIsItem(this.issueFilter);

    }

    resetTable() {
        this.updateHeightContainer();
    }
    resetTableMulti() {
        this.updateHeightContainerMulti();
    }

    updateHeightContainer() {
        setTimeout(() => {
            this.setMinHeightTable();
            let HTMLElement = document.querySelector('.filter-container') as HTMLElement;
            if (HTMLElement && HTMLElement.offsetHeight) {
                let fullHeight = window.innerHeight - (this.defaultMaxHeightList + 30);
                if (this.card == true) {
                    this.innerHeight = fullHeight - (HTMLElement.offsetHeight - 60);
                    this.innerHeightListNoneItem = this.innerHeight + 80;
                } else {

                    this.innerHeight = fullHeight - (HTMLElement.offsetHeight - 60);
                    this.innerHeightListItem = this.innerHeight + 40;
                }

            }
        }, 100);
    }

    updateHeightContainerMulti() {
        setTimeout(() => {
            this.setMinHeightTable();
            let HTMLElement = document.querySelector('.filter-containerMulti') as HTMLElement;
            if (HTMLElement && HTMLElement.offsetHeight) {
                let fullHeight = window.innerHeight - (this.defaultMaxHeightList + 30);

                this.innerHeightCardItem = fullHeight - (HTMLElement.offsetHeight - 35) + 80;

                let listHeight = fullHeight - HTMLElement.offsetHeight - 5;

                this.innerHeightListItem = listHeight + 80;
                this.setMinHeightTable(".full-height", this.innerHeightListItem);

            }


            let HTMLElement2 = document.querySelector('.filter-containerMultiIssueReceipt') as HTMLElement;
            if (HTMLElement2 && HTMLElement2.offsetHeight) {

                let fullHeight2 = window.innerHeight - (this.defaultMaxHeightList + 30);
                let listHeight2 = fullHeight2 - HTMLElement2.offsetHeight;

                this.innerHeightListItemIssue = listHeight2 + 80;
                this.setMinHeightTable(".full-height2", this.innerHeightListItemIssue);
            }

        }, 100);


    }


    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 30) ;
        this.setMinHeightTable();
        this.updateHeightContainerMulti();
        this.updateHeightContainer();
    }


    selectItem(Params: any) {
        if (Params.isCheck) {
            this.filterItemListIssue.push(Params.id);
            this.filterItemIssueReceiptCredit.items = this.filterItemListIssue;
            this.selectedItemFilterIssueReceipt.push(Params.id);
        } else {
            var index = this.filterItemListIssue.findIndex(t => t == Params.id);
            if (index != -1) {
                this.filterItemListIssue.splice(index, 1);
            }

            var index2 = this.selectedItemFilterIssueReceipt.findIndex(t => t == Params.id);
            if (index2 != -1) {
                this.selectedItemFilterIssueReceipt.splice(index, 1);
            }

            this.filterItemIssueReceiptCredit.items = this.filterItemListIssue;
        }
        if (this.receiveFrom == 14) {
            this.getListItemReceiptCusotmerCredits();

        } else if (this.receiveFrom == 11) {
            this.getListItemIssuesales();
        }
    }

    selectItemReceiptCredit(params: any) {
        if (params.isCheck) {
            this.listItemIssues.push(params);
        } else {
            var index = this.listItemIssues.findIndex(t => t.id == params.id);
            if (index != -1) {
                this.listItemIssues.splice(index, 1);
            }
        }

        let staticId = "";
        for (let i of this.listItemIssues) {
            if (staticId != "" && staticId != i.id) {
                this.isDisabled = true;
                return;
            }
            staticId = i.id;
        }
        if (this.listItemIssues.length != 0) {
            this.isDisabled = false;
        } else {
            this.isDisabled = true;
        }

    }


    selectItemIssueSales(params: any) {

        if (params.isCheck) {
            this.listItemIssues.push(params);
            this.selectedItemIssueItems.push({ id: params.id, batchNoId: params.batchNoId });
        } else {
            var index = this.listItemIssues.findIndex(t => t.id == params.id && t.batchNoId == params.batchNoId);
            if (index != -1) {
                this.listItemIssues.splice(index, 1);
            }
            var index2 = this.selectedItemIssueItems.findIndex(t => t.id == params.id && t.batchNoId == params.batchNoId);
            if (index2 != -1) {
                this.selectedItemIssueItems.splice(index2, 1);
            }
        }

        let staticId = "";
        for (let i of this.listItemIssues) {
            if (staticId != "" && staticId != i.itemIssueSaleId) {
                this.isDisabled = true;
                return;
            }
            staticId = i.itemIssueSaleId;
        }
        if (this.listItemIssues.length != 0) {
            this.isDisabled = false;
        } else {
            this.isDisabled = true;
        }
    }

    addItemFromNone(params: any) {
        if (params.isCheck) {
            this.itemListsFromNone.push(params);
            this.selectedItemNones.push(params.id);
        } else {
            var index = this.itemListsFromNone.findIndex(t => t.id == params.id);
            if (index != -1) {
                this.itemListsFromNone.splice(index, 1);
            }
            var index2 = this.selectedItemNones.findIndex(t => t == params.id);
            if (index2 != -1) {
                this.selectedItemNones.splice(index, 1);
            }
        }
        if (this.itemListsFromNone.length != 0) {
            this.isDisabled = false;
        } else {
            this.isDisabled = true;
        }
    }

    public show(receiveFrom?: number, data?: any[], exceptId?: string, filter?: string, isFilterAverageCost?: boolean, locationId?: number, customerId?: string) {
        if (isFilterAverageCost == true) {
            this.filter.date = moment();
            this.filter.isFilterAverageCost = true;
            this.filter.locations = [locationId];
        } else {
            this.filter = new GetItemListInputFind();
            this.filter.filter = "";
        }
        if (this.receiveFrom != receiveFrom) {
            this.getItemProperties();
            this.issueFilter = [];
            this.issueFilter = [
                {
                    isCheck: false,
                    title: this.l("Date"),
                    name: "Date",

                },
                {
                    isCheck: true,
                    title: this.l("IsItem"),
                    name: "IsItem",


                },
                {
                    isCheck: true,
                    title: this.l("Location"),
                    name: "Location",

                },
                {
                    isCheck: false,
                    title: this.l("Lot"),
                    name: "Lot",
                },

                {
                    isCheck: true,
                    title: this.l("Customer"),
                    name: "Customer",

                },
            ];
            this.AddFilter = "LessSettings";
            this.AddFilterIssue = "LessSettingsIssue";
            this.innerHeight = (window.innerHeight - (this.defaultMaxHeightList + 80));
            this.innerHeightListItem = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 80;
            this.innerHeightListItemIssue = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 80;
            this.innerHeightCardItem = (window.innerHeight - (this.defaultMaxHeightList + 40)) + 80;
            this.innerHeightListNoneItem = (window.innerHeight - (this.defaultMaxHeightList + 80)) + 140;

        }
        if (customerId != null || customerId != undefined) {
            this.filterItemIssueReceiptCredit.customers = [customerId];
            this.model.customerList = [customerId];
        }
        if (locationId != null || locationId != undefined) {
            this.filter.locations = [locationId];
            this.model.locations = [locationId];
        }
        this.selectedItemNones = [];
        this.filterItemListIssue = [];
        this.selectedItemFilterIssueReceipt = [];
        this.isAuto = isFilterAverageCost;
        this.selectedItemIssueItems = [];
        this.display = true;
        this.card = true;
        this.isDisabled = true;
        this.itemListsFromNone = [];
        this.filterItemIssueReceiptCredit.items = [];
        this.filterItemIssueReceiptCredit.filter = filter;
        this.receiveFrom = receiveFrom;

        //receiveFrom == 1 => none, receiveFrom == 14 => customer credit, receiveFrom == 11 => item issue sale
        if (this.receiveFrom == 1) {
            this.IsReceiveFrom = false;
        } else if (this.receiveFrom == 14) {
            this.listItemIssues = [];
            this.IsReceiveFrom = true;
            this.selectDefaultDateName = 'asOf';
            this.selectDate({ value: this.selectDefaultDateName });
            if (!this.itemListsReceiptIssues || this.itemListsReceiptIssues.length == 0) {
                this.getListItemReceiptCusotmerCredits()
            };


        } else if (this.receiveFrom == 11) {
            this.selectedItemIssueItems = data;
            this.exceptId = exceptId;
            this.getListItemIssuesales();
            this.IsReceiveFrom = true;
            this.selectDefaultDateName = 'asOf';
            this.selectDate({ value: this.selectDefaultDateName });

        }
        if (this.receiveFrom == 1) {
            this.getLists();
        } else {
            this.getListsItem();
        }


    }

    close(): void {
        this.display = false;
        this.card = true;
    }
    save(): void {
        if (this.receiveFrom == 1) {
            this.modalAdd.emit(this.itemListsFromNone);
        } else if (this.receiveFrom == 14) {
            this.modalAdd.emit(this.listItemIssues);
        } else if (this.receiveFrom == 11) {
            this.modalAdd.emit(this.listItemIssues);
        }
        this.display = false;
    }

    getLot(params) {
        this.model.lots = params;
    }
    getLocation(params) {
        this.model.locations = params;
        this.filterSubmitIssue(false);
    }

    selectedCusotmerChange(params) {
        this.customerSelectedChange.emit(params);
        this.filterSubmitIssue(false);
    }

    changeIsItem(param: any) {

        this.selectDefaultDateName = 'asOf';
        this.selectDate({ value: this.selectDefaultDateName });
        if (param.name != "IsItem") return;
        if (param.name == "IsItem" && param.isCheck == true) {
            this.paginatorFilterItem = new Paginator();
            this.colsCss = "col-md-7";
            this.isItem = true;
        }

        else {
            this.colsCss = "col-md-12"
            this.isItem = false;

        };
    }

    getLists(event?: LazyLoadEvent): void {
        if (this.receiveFrom > 0) {
            this.primengTableHelper.showLoadingIndicator();
            this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
            this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginator, event);
            this.refreshList(event);

        }
    }

    getListsItem(event?: LazyLoadEvent): void {
        if (this.receiveFrom > 0) {
            this.primengTableHelper.showLoadingIndicator();
            this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorFilterItem, event);
            this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
            this.refreshListItem(event);

        }
    }

    getListItemReceiptCusotmerCredits(event?: LazyLoadEvent): void {

        if (this.receiveFrom == 14 && this.receiveFrom > 0) {
            this.primengTableHelper.showLoadingIndicator();
            this.filterItemIssueReceiptCredit.sorting = this.primengTableHelper.getSorting(this.dataTableItemIssue);
            this.filterItemIssueReceiptCredit.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorItemIssue, event);
            this.filterItemIssueReceiptCredit.skipCount = this.primengTableHelper.getSkipCount(this.paginatorItemIssue, event);
            this.refreshListReceiptCustomerCredits(event);
        }
    }

    getListItemIssuesales(event?: LazyLoadEvent): void {

        if (this.receiveFrom == 11 && this.receiveFrom > 0) {
            this.primengTableHelper.showLoadingIndicator();
            this.filterItemIssueReceiptCredit.sorting = this.primengTableHelper.getSorting(this.dataTableItemReceipt);
            this.filterItemIssueReceiptCredit.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorItemReceipt, event);
            this.filterItemIssueReceiptCredit.skipCount = this.primengTableHelper.getSkipCount(this.paginatorItemReceipt, event);
            this.refreshListIssuesales(event);
        }
    }

    private refreshListItem(event?: LazyLoadEvent) {
        this.setMinHeightTable();
       // this.updateHeightContainerMulti();
        this._itemService.find(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemFilterIssueReceipt.length && this.selectedItemFilterIssueReceipt.indexOf(x.id) >= 0,
                        id: x.id,
                        averageCost: x.averageCost,
                        description: x.description,
                        inventoryAccount: x.inventoryAccount,
                        inventoryAccountId: x.inventoryAccountId,
                        isActive: x.isActive,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                        itemType: x.itemType,
                        lotId: x.lotId,
                        lotName: x.lotName,
                        property: x.property,
                        purchaseAccount: x.purchaseAccount,
                        purchaseAccountId: x.purchaseAccountId,
                        purchaseCost: x.purchaseCost,
                        purchaseTax: x.purchaseTax,
                        purchaseTaxId: x.purchaseTaxId,
                        qtyOnHand: x.qtyOnHand,
                        reorderPoint: x.reorderPoint,
                        saleAccount: x.saleAccount,
                        saleAccountId: x.saleAccountId,
                        salePrice: x.salePrice,
                        saleTax: x.saleTax,
                        saleTaxId: x.saleTaxId,
                        trackSerial: x.trackSerial,
                        LotName: x.lotName,
                        LotId: x.lotId,
                        QtyOnHand: x.qtyOnHand,
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        useBatchNo: x.useBatchNo,
                        trackExpiration: x.trackExpiration,

                    };

                    if (item.imageId) this.loadImage(item);

                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();

                this.filterItemIssueReceiptCredit.items = [];
                if (this.receiveFrom == 14) {
                    this.getListItemReceiptCusotmerCredits();
                }
                else if (this.receiveFrom == 11) {
                    this.getListItemIssuesales();
                }


            });
    }

    loadImage(model: any) {
        //download image
        if (model.imageId) {
            this.download(model.imageId, "blob", ds => {
                model.imageUrl = URL.createObjectURL(ds);
            });
        }
    }

    private refreshList(event?: LazyLoadEvent) {
        this.setMinHeightTable();
       // this.updateHeightContainerMulti();
        this._itemService.find(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginator, event);
                result.items.map(x => {
                    let item = {
                        isCheck: this.selectedItemNones.length && this.selectedItemNones.indexOf(x.id) >= 0,
                        id: x.id,
                        averageCost: x.averageCost,
                        description: x.description,
                        inventoryAccount: x.inventoryAccount,
                        inventoryAccountId: x.inventoryAccountId,
                        isActive: x.isActive,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                        itemType: x.itemType,
                        lotId: x.lotId,
                        lotName: x.lotName,
                        property: x.property,
                        purchaseAccount: x.purchaseAccount,
                        purchaseAccountId: x.purchaseAccountId,
                        purchaseCost: x.purchaseCost,
                        purchaseTax: x.purchaseTax,
                        purchaseTaxId: x.purchaseTaxId,
                        qtyOnHand: x.qtyOnHand,
                        reorderPoint: x.reorderPoint,
                        saleAccount: x.saleAccount,
                        saleAccountId: x.saleAccountId,
                        salePrice: x.salePrice,
                        saleTax: x.saleTax,
                        saleTaxId: x.saleTaxId,
                        trackSerial: x.trackSerial,
                        LotName: x.lotName,
                        LotId: x.lotId,
                        QtyOnHand: x.qtyOnHand,
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                        useBatchNo: x.useBatchNo,
                        trackExpiration: x.trackExpiration
                    };

                    if (item.imageId) this.loadImage(item);

                    this.itemLists.push(item);
                });

                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();

            });
    }

    private refreshListReceiptCustomerCredits(event?: LazyLoadEvent) {
        let fromDate = moment(this.model.fromDate);
        let toDate = moment(this.model.toDate);
       // this.updateHeightContainerMulti();
        this.setMinHeightTable();
        this.filterItemIssueReceiptCredit.items = this.filterItemListIssue;
        this._customerCreditService.getCustomerCreditHeader(
            this.model.customerList,
            this.model.locations,
            this.model.lots,
            this.filterItemIssueReceiptCredit.items,
            fromDate,
            toDate,
            this.filterItemIssueReceiptCredit.filter,
            this.filterItemIssueReceiptCredit.sorting,
            this.filterItemIssueReceiptCredit.maxResultCount,
            this.filterItemIssueReceiptCredit.skipCount
        ).subscribe((result) => {
            this.itemListsReceiptIssues = [];
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorItemIssue, event);
            result.items.map(x => {
                let item = {
                    isCheck: false,
                    date: x.date,
                    id: x.id,
                    issueCreditNo: x.creditNo,
                    vendorName: x.customer.customerName,
                    itemCount: x.totalItem,
                    total: x.total,
                    locationName: x.locationName,
                };
                this.itemListsReceiptIssues.push(item);
            });

            this.totalCountIssue = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();

            });
        this.updateHeightContainerMulti();
    }

    private refreshListIssuesales(event?: LazyLoadEvent) {
        let fromDate = moment(this.model.fromDate);
        let toDate = moment(this.model.toDate);

        this.filterItemIssueReceiptCredit.items = this.filterItemListIssue;
        this.setMinHeightTable();
        //this.updateHeightContainerMulti();
        this._itemIssueSaleService.getNewItemIssueForCutomerCredit(
            this.model.customerList,
            this.model.locations,
            this.model.lots,
            fromDate,
            toDate,           
            this.filterItemIssueReceiptCredit.items,
            FilterType._1,
            this.filterItemIssueReceiptCredit.filter,
            this.filterItemIssueReceiptCredit.sorting,
            this.filterItemIssueReceiptCredit.maxResultCount,
            this.filterItemIssueReceiptCredit.skipCount,
            this.exceptId,

        ).subscribe((result) => {
            this.itemListsReceiptIssues = [];
            this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorItemIssue, event);
            result.items.map(x => {
                let item = {
                    isCheck: (this.selectedItemIssueItems.length && this.selectedItemIssueItems.findIndex(f => f.id == x.id && f.batchNoId == x.batchNoId ) >= 0),
                    date: x.date,
                    id: x.id,
                    itemIssueSaleId: x.itemIssueId,
                    receiptNo: x.issueNo,
                    itemName: x.itemName,
                    itemCode: x.itemCode,
                    itemId: x.itemId,
                    qty: x.qty,
                    lotName: x.lotName,
                    lotId: x.lotId,
                    orderId: x.orderId,
                    orderNo: x.orderNo,
                    orderRef: x.orderReference,
                    deliveryId: x.deliveryId,
                    deliveryNo: x.deliveryNo,
                    deliveryReference: x.deliveryReference,
                    useBatchNo: x.useBatchNo,
                    expirationDate: x.expirationDate,
                    batchNoId: x.batchNoId,
                    batchNumber: x.batchNumber,
                    trackSerial: x.trackSerial,
                    trackExpiration: x.trackExpiration,
                    itemBatchNos: x.batchNoId ? [BatchNoItemOutput.fromJS({ batchNoId: x.batchNoId, batchNumber: x.batchNumber, qty: x.qty, expirationDate: x.expirationDate })] : []
                };
                this.itemListsReceiptIssues.push(item);
            });

            this.listItemIssues = this.itemListsReceiptIssues.filter(s => s.isCheck);

            if (this.selectedItemIssueItems.length <= 0) {
                this.listItemIssues = [];
                for (var i of this.selectedItemIssueItems) {
                    let oldData = this.itemListsReceiptIssues.find(t => t.id == i.id && t.batchNoId == i.batchNoId);
                    if (oldData != null) {
                        this.selectItemIssueSales(oldData);
                    }
                }
            }
            else {
                let staticId = "";
                for (let i of this.listItemIssues) {
                    if (staticId != "" && staticId != i.itemReceiptId) {
                        this.isDisabled = true;
                        return;
                    }
                    staticId = i.itemReceiptId;
                }



            }


            if (this.itemListsReceiptIssues.length > 0 && this.selectedItemIssueItems.length > 0 ) {
                this.isDisabled = false;
            } else {
                this.isDisabled = true;
            }
            this.totalCountIssue = result.totalCount;
            this.primengTableHelper.hideLoadingIndicator();

            });
        this.updateHeightContainerMulti();
    }

    filterSubmit(fromClick: boolean): void {
        this.model.isClickSubmit = fromClick;
        this.filterItemListIssue = [];
        this.selectedItemFilterIssueReceipt = [];
        if (this.properties && this.properties.length > 0) {
            this.model.properties = [];
            this.properties.map(x => {
                if (x.propertyValueIds && x.propertyValueIds instanceof Array && x.propertyValueIds.length > 0) {
                    let properties = GetListPropertyFilter.fromJS({
                        propertyId: x.items.id,
                        propertyValueIds: x.propertyValueIds
                    });
                    this.model.properties = this.model.properties.concat(properties);
                }
            });
        }
        this.submitChange.emit(this.model);
        this.primengTableHelper.isLoading = true;
        this.filter.filter = this.model.filter;
        this.filter.propertyDics = this.model.properties;
        if (this.receiveFrom == 1) {
            this.getLists();
        } else {
            this.getListsItem();
        }


    }


    filterSubmitIssue(fromClick: boolean): void {
        this.model.isClickSubmit = fromClick;
        this.primengTableHelper.isLoading = true;
        this.submitChange.emit(this.model);
        if (this.receiveFrom == 14) {
            this.getListItemReceiptCusotmerCredits();

        } else if (this.receiveFrom == 11) {
            this.getListItemIssuesales();
        }

    }

    // Start for Item 
    private getItemProperties() {
        this.itemTypeInput = new GetItemTypeListInput();
        this.properties = [];
        this._itemPropertyService.find(this.itemTypeInput).subscribe((result) => {
            result.items.map(x => {
                this.properties.push({ isCheck: false, items: x });
            });

        });
    }    
    // filter date

    private initDateRange() {
        this.dateLists = [
            {
                value: 'asOf',
                label: this.l('AsOf')
            },
            {
                value: 'asOfToday',
                label: this.l('AsOfToday')
            },
            {
                value: 'today',
                label: this.l('Today')
            },
            {
                value: 'thisWeek',
                label: this.l('ThisWeek')
            },
            {
                value: 'thisWeekToDate',
                label: this.l('ThisWeekToDate')
            },
            {
                value: 'thisMonth',
                label: this.l('ThisMonth')
            },
            {
                value: 'thisMonthToDate',
                label: this.l('ThisMonthToDate')
            },
            {
                value: 'thisQuarter',
                label: this.l('ThisQuarter')
            },
            {
                value: 'thisQuarterToDate',
                label: this.l('ThisQuarterToDate')
            },
            {
                value: 'thisSemester',
                label: this.l('ThisSemester'),
            },
            {
                value: 'thisSemesterToDate',
                label: this.l('ThisSemesterToDate'),
            },
            {
                value: 'thisYear',
                label: this.l('ThisYear')
            },
            {
                value: 'thisYearToDate',
                label: this.l('ThisYearToDate')
            },
            {
                value: 'thisYearToLastMonth',
                label: this.l('ThisYearToLastMonth')
            },
            {
                value: 'yesterday',
                label: this.l('Yesterday')
            },
            {
                value: 'lastWeek',
                label: this.l('LastWeek')
            },
            {
                value: 'lastWeekToDate',
                label: this.l('LastWeekToDate')
            },
            {
                value: 'lastMonth',
                label: this.l('LastMonth')
            },
            {
                value: 'lastMonthToDate',
                label: this.l('LastMonthToDate')
            },
            {
                value: 'lastQuarter',
                label: this.l('LastQuarter')
            },
            {
                value: 'lastQuarterToDate',
                label: this.l('LastQuarterToDate')
            },
            {
                value: 'lastSemester',
                label: this.l('LastSemester')
            },
            {
                value: 'lastSemesterToDate',
                label: this.l('LastSemesterToDate')
            },
            {
                value: 'lastYear',
                label: this.l('LastYear')
            },
            {
                value: 'lastYearToDate',
                label: this.l('LastYearToDate')
            },
            {
                value: 'custom',
                label: this.l('DateRangeCustom')
            }
        ];

        if (this.hideAsOfSelectDate) {
            this.dateLists = this.dateLists.splice(2);//remove 2 elements of as of
        }
        if (this.displayAsOfSelectDate) {
            this.dateLists = [this.dateLists[0], this.dateLists[1]];
        }
    }

    selectDate(date: any) {
        this.disableFromDate = true;
        this.disableToDate = true;
        let fromDate, toDate;
        switch (date.value) {
            case 'asOf':
                fromDate = moment("1970-01-01");
                toDate = this.model.toDate;//moment();
                this.getDate(fromDate, toDate);
                break;
            case 'asOfToday':
                fromDate = moment("1970-01-01");
                toDate = moment();
                this.disableToDate = false;
                this.getDate(fromDate, toDate);
                break;
            case 'today':
                fromDate = moment();
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisWeek':
                fromDate = moment().startOf('week');
                toDate = moment().endOf('week');
                this.getDate(fromDate, toDate);
                break;
            case 'thisWeekToDate':
                fromDate = moment().startOf('week');
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisMonth':
                fromDate = moment().startOf('month');
                toDate = moment().endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'thisMonthToDate':
                fromDate = moment().startOf('month');
                toDate = moment();
                this.getDate(fromDate, toDate);
                break;
            case 'thisQuarter':
                fromDate = moment().startOf('quarter');
                toDate = moment().endOf('quarter');
                this.getDate(fromDate, toDate);
                break;
            case 'thisQuarterToDate':
                fromDate = moment().startOf('quarter');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'thisSemester':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 5,
                            day: 1
                        })).endOf('month');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 11,
                            day: 1
                        })).endOf('month');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'thisSemesterToDate':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'thisYear':
                fromDate = moment().startOf('year');
                toDate = moment().endOf('year');
                this.getDate(fromDate, toDate);
                break;
            case 'thisYearToDate':
                fromDate = moment().startOf('year');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'thisYearToLastMonth':
                fromDate = moment().startOf('year');
                toDate = moment().subtract(1, 'months').endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'yesterday':
                fromDate = moment().subtract(1, 'days').startOf('day');
                toDate = moment().subtract(1, 'days').endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastWeek':
                fromDate = moment().subtract(1, 'weeks').startOf('week');
                toDate = moment().subtract(1, 'weeks').endOf('week');
                this.getDate(fromDate, toDate);
                break;
            case 'lastWeekToDate':
                fromDate = moment().subtract(1, 'weeks').startOf('week');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastMonth':
                fromDate = moment().subtract(1, 'months').startOf('month');
                toDate = moment().subtract(1, 'months').endOf('month');
                this.getDate(fromDate, toDate);
                break;
            case 'lastMonthToDate':
                fromDate = moment().subtract(1, 'months').startOf('month');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastQuarter':
                fromDate = moment().subtract(1, 'quarters').startOf('quarter');
                toDate = moment().quarter(moment().quarter() - 1).endOf('quarter');
                this.getDate(fromDate, toDate);
                break;
            case 'lastQuarterToDate':
                fromDate = moment().subtract(1, 'quarters').startOf('quarter');
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            case 'lastSemester':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 11,
                            day: 1
                        })).endOf('month');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 5,
                            day: 1
                        })).endOf('month');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'lastSemesterToDate':
                if (moment().month() <= 5) {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 6,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                } else {
                    fromDate = moment(
                        moment({
                            year: (moment().year()),
                            month: 0,
                            day: 1
                        })).startOf('month');
                    toDate = moment().endOf('day');
                }
                this.getDate(fromDate, toDate);
                break;
            case 'lastYear':
                fromDate = moment({
                    year: (moment().year() - 1),
                    month: 0,
                    day: 1
                });
                toDate = moment({
                    year: (moment().year() - 1),
                    month: 11,
                    day: 31
                });
                this.getDate(fromDate, toDate);
                break;
            case 'lastYearToDate':
                fromDate = moment({
                    year: (moment().year() - 1),
                    month: 0,
                    day: 1
                });
                toDate = moment().endOf('day');
                this.getDate(fromDate, toDate);
                break;
            default:
                fromDate = this.model.fromDate ? this.model.fromDate : moment().startOf('day');
                toDate = this.model.toDate ? this.model.toDate : moment().endOf('day');
                this.getDate(fromDate, toDate);
                //this.disableFromDate = false;
                //this.disableToDate = false;
                break;
        }

    }
    private getDate(fromDate: Date, toDate: Date) {
        this.model.fromDate = new Date(fromDate);
        this.model.toDate = new Date(toDate);
    }

    compareFromDate() {
        if (this.model.fromDate > this.model.toDate) {
            this.model.toDate = this.model.fromDate;
        }
    }

    compareToDate() {
        if (this.model.toDate < this.model.fromDate) {
            this.model.fromDate = this.model.toDate;
        }
    }

}




