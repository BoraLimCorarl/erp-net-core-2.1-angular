import { Component, Injector, Input, ViewChild, HostListener, OnInit, AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { GalleryComponentBase, PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { ItemServiceProxy, GetItemListInput, EntityDtoOfGuid, ItemGetListOutput, VendorCreditServiceProxy, ReportOutput, CollumnOutput, GetItemTypeListInput, PropertyServiceProxy, PropertyOutput, TwoFactorLoginSettingsEditDto, ItemTypeDetailOutput, GetListPropertyFilter, ItemIssueVendorCreditServiceProxy, GetListItemReceiptInput, ItemReceiptServiceProxy, GetItemListInputFind, ItemIssueServiceProxy, ItemReceiptCustomerCreditServiceProxy, CustomerCreditServiceProxy, FilterType2, FilterType, BatchNoItemOutput, GetListPrintBarcodeInput, GetPrintBarcodeInput } from '@shared/service-proxies/service-proxies';
import { FilterOption, IOptionFilter } from '@app/main/shared/filter-saction.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { forEach } from 'lodash';
import { AppConsts } from '@shared/AppConsts';
import { finalize } from 'rxjs/operators';
//import { NgxBarcodeModule } from 'ngx-barcode';
@Component({
    selector: 'print-barcode',
    templateUrl: './print-barcode.component.html',
    styleUrls: ['../../point-of-sales/point-of-sale.component.css', './print-barcode.component.css'],
    animations: [appModuleAnimation()]
})

export class PrintBarcodeComponent extends GalleryComponentBase implements OnInit {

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

    listcounts: number;
    cardcounts: number;
    display: boolean = false;
    moreSetting: boolean = false;
    filter: GetItemListInputFind;
    entity: EntityDtoOfGuid;
    isDisabled: boolean = true;
    innerHeightListItem: number = 0;
   // innerHeightListItemBarcode: number = 0;
    card: boolean = true;
    model: FilterOption;
    loading: boolean = false;
    indexPage: number = 0;
    IsCheck: boolean = false;
    IsReceiveFrom: boolean = false;
    sidebar: number;
    propertyValueId: any;
    AddFilter: string;
    itemsForPrint: any = [];
    itemTypeInput: GetItemTypeListInput;
    isAuto: boolean = false;
    itemListHeight: number;
    innerHeightCardItem: number = 0;
    filePath: string;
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


    modelInvoice: any = [];
    constructor(injector: Injector,
        private _itemService: ItemServiceProxy,
        private _itemPropertyService: PropertyServiceProxy) {
        super(injector);
    }

    AdvFlter(params: number) {
        if (params == 1) {
            this.AddFilter = "LessSettings"
        } else {
            this.AddFilter = "MoreSettings";
        }     
        this.updateHeightContainerMulti();
        this.updateHeightContainer();
    }


    ngOnInit() {

        this.model = new FilterOption();
        this.entity = new EntityDtoOfGuid();
        this.filter = new GetItemListInputFind();
        this.AddFilter = "LessSettings";
        //Set view height
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.innerHeightListItem = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
       // this.innerHeightListItemBarcode = this.innerHeightListItem + 350;
        this.innerHeightCardItem = window.innerHeight - (this.defaultMaxHeightList + 40) + 70;
        //this.filter.itemTypes = ;     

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

                } else {

                    this.innerHeight = fullHeight - (HTMLElement.offsetHeight - 60);
                    this.innerHeightListItem = this.innerHeight;
                    //this.innerHeightListItemBarcode = this.innerHeight + 360;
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

                this.innerHeightCardItem = fullHeight - (HTMLElement.offsetHeight - 35) + 70;

                let listHeight = fullHeight - HTMLElement.offsetHeight - 5;

                this.innerHeightListItem = listHeight + 30;
              // this.innerHeightListItemBarcode = listHeight + 460;
                this.setMinHeightTable(".full-height", this.innerHeightListItem);
            }

        }, 100);


    }

    @HostListener('window:resize', ['$event'])
    onResize(event?) {
        this.innerHeight = window.innerHeight - (this.defaultMaxHeightList + 80) + 80;
        this.setMinHeightTable();
        this.updateHeightContainerMulti();
        this.updateHeightContainer();
    }

    selectItem(params: any) {

        let isDuplicate = this.itemsForPrint.find(t => t.id == params.id);
        if (isDuplicate) {
            this.itemsForPrint.find(t => t.id == params.id).qty++;
        } else {
            params.qty = 1;
            this.itemsForPrint.push(params);
        }
      //  this.resetTableMulti();

    }

    deleteItem(param, index) {
        this.itemsForPrint.splice(index, 1);
    }
    public show(params?: any[]) {

        this.itemsForPrint = [];
        if (params != undefined && params.length > 0) {
            this.itemsForPrint = params;
        }
        this.filter = new GetItemListInputFind();
        this.display = true;
        this.card = true;
        this.isDisabled = true;
        this.getListsItem();
        this.getItemProperties();
    }

    close(): void {
        this.display = false;
        this.card = true;
    }

    // save() {
    //     this.loading = true;

    //     var input = this.itemsForPrint.map(d => {

    //         var obj = GetPrintBarcodeInput.fromJS({
    //             id: d.id,
    //             qty: d.qty,
    //             barcode: d.barcode,
    //         });
    //         return obj;
    //     });
    //     var inputs = GetListPrintBarcodeInput.fromJS({
    //         items: input,
    //     });

    //     this._itemService.printBarcode(inputs)
    //         .pipe(finalize(() => this.loading = false))
    //         .subscribe((result) => {
    //             this.filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
    //             this.showPreview(this.filePath);
    //         });
    // }

    save(): void {
        var popupWin;
        popupWin = window.open('', '_blank', 'top=0,left=0,height=100%,width=auto,');
        popupWin.document.open();
        var content = `
        <!doctype html>
        <html lang="en" dir="ltr">            
        <head>        
            <meta charset="utf-8">
            <title></title>         
            <link rel="stylesheet" href="${AppConsts.appBaseUrl}/assets/fonts/font-khmer.css">
            <style type="text/css">         
                @media print {
                    @page {
                        size: 4cm 2cm;
                    }
                }   
                body {
                    margin: 0;
                    margin-right: 0;
                }
        </style>          
        </head>
        <body onload = "setTimeout(()=>{window.print(); window.close();}, 500)">`;
        for (let item of this.itemsForPrint) {
            for (let i = 1; i <= item.qty; i++) {
                content += `                    
            <div style="text-align:center">                                       
            <img alt='Barcode Generator TEC-IT' style="max-width:36mm; max-height:15mm; padding-top: 3px;"
            src='https://barcode.tec-it.com/barcode.ashx?data=${item.barcode}'/>               
           </div>`
            }
        }
        content += `               
        </body>
        </html>`;
        popupWin.document.write(content);
        popupWin.document.close();

    }

    getListsItem(event?: LazyLoadEvent): void {
        this.primengTableHelper.showLoadingIndicator();
        this.filter.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorFilterItem, event);
        this.filter.skipCount = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
        this.refreshListItem(event);

    }


    private refreshListItem(event?: LazyLoadEvent) {
        this.setMinHeightTable();
        this._itemService.findBarcode(this.filter)
            .subscribe((result) => {
                this.itemLists = [];
                this.indexPage = this.primengTableHelper.getSkipCount(this.paginatorFilterItem, event);
                result.items.map(x => {
                    let item = {
                        qty: 1,
                        isCheck: false,
                        id: x.id,
                        itemCode: x.itemCode,
                        itemName: x.itemName,
                        barcode: x.barcode,
                        imageId: x.imageId,
                        imageUrl: this.blankItemImageUrl,
                    };

                    if (item.imageId) this.loadImage(item);
                    this.itemLists.push(item);
                });
                this.primengTableHelper.totalRecordsCount = result.totalCount;
                this.primengTableHelper.hideLoadingIndicator();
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

    filterSubmit(fromClick: boolean): void {
        this.model.isClickSubmit = fromClick;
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
        this.getListsItem();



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

}




