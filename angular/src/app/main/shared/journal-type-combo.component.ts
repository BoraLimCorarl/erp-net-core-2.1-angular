import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CommonLookupServiceProxy, GetStatusOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';

@Component({
    selector: 'journal-type-combo',
    template: `
        <ng-select [items]="journalTypeLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"
                   bindLabel="label"
                   bindValue="value"
                   placeholder="{{l('SelectJournalType')}}"
                   (change)="selected()"
                   [(ngModel)]="selectedJournalType">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class JournalTypeComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;

    searchable: boolean = true;
    journalTypeLists: Array<any>;
    //filter: GetAccountTypeListInput;
    @Input() selectedJournalType: any;
    @Input() isMultiple: boolean = true;
    @Input() listForInventory: boolean = false;
    @Input() listForItemReceipt: boolean = false;
    @Input() listForItemIssue: boolean = false;// property for display in inventory transaction list
    @Input() listForBill: boolean = false;// property for display in bill getlist view only bill and vendor credit
    @Input() listForInvoice: boolean = false;// property for display in bill getlist view only invoice and customer credit
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "journal-type-compbo";
    constructor(
        private _commonService: CommonLookupServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        this.selectedJournalType = this.selectedJournalType instanceof Array ? this.selectedJournalType : String(this.selectedJournalType);
       
        let cache = this._cacheService.getCache(this.cacheName);
        if (!cache) {
            this.init();
        } else {
            if (cache.data && cache.data.length == 0) {
                this.init();
            } else {
                this.setValue(cache.data);
            }
        }
    }

    private init(): void {
        this._commonService.getJournalType().subscribe(result => {
            this.setValue(result);
            this._cacheService.setCache(this.cacheName, { data: result });
        });
    }

    private setValue(result: Array<any>) {
        if (!result || result.length == 0) return;
        let arrayList = [];
        result.map(item => {
            if (this.listForBill) {
                if (item.status == 2 || item.status == 5) {
                    arrayList.push({
                        label: this.l(item.code),
                        value: item.status.toString()
                    });
                }
            } else if (this.listForInvoice) {
                if (item.status == 6 || item.status == 8) {
                    arrayList.push({
                        label: this.l(item.code),
                        value: item.status.toString()
                    });
                }
            } else if (this.listForInventory) {
                if (item.status == 3 || item.status == 10 || item.status == 11
                    || item.status == 12 || item.status == 13 || item.status == 14
                    || item.status == 15 || item.status == 16 || item.status == 17
                    || item.status == 22 || item.status == 23 || item.status == 7 || item.status ==24) {
                    let stringCode = item.status == 3 ? this.l(item.code) 
                        : item.status == 10 ? item.code 
                            : item.status == 11 ? item.code 
                                : item.status == 12 ? item.code 
                                    : item.status == 13 ? item.code 
                                        : item.status == 14 ? item.code 
                                            : item.status == 15 ? this.l(item.code) 
                                                : item.status == 16 ? this.l(item.code) 
                                                    : item.status == 17 ? this.l(item.code) 
                                                        : item.status == 22 ? this.l(item.code) 
                                                            : item.status == 23 ? this.l(item.code) 
                                                                : item.status == 7 ? this.l(item.code) 
                                                                 : item.status == 24 ? this.l(item.code)
                                                                   : item.code;
                    arrayList.push({
                        label: stringCode,
                        value: item.status.toString()
                    });
                }

            }

            else if (this.listForItemReceipt) {
                if (item.status == 3 || item.status == 10 || item.status == 11
                    || item.status == 12 || item.status == 13 || item.status == 23) {
                    let stringCode =
                        item.status == 3 ? this.l(item.code) 
                            : item.status == 10 ? item.code 
                                : item.status == 11 ? item.code 
                                    : item.status == 12 ? item.code 
                                        : item.status == 13 ? item.code 
                                            : item.status == 23 ? this.l(item.code) 
                                                : item.code;
                    arrayList.push({
                        label: stringCode,
                        value: item.status.toString()
                    });
                }
            }

            else if (this.listForItemIssue) {
                if (item.status == 14 || item.status == 15 || item.status == 16 || item.status == 17
                    || item.status == 22 || item.status == 7) {
                    let stringCode = item.status == 14 ? item.code 
                        : item.status == 15 ? this.l(item.code) 
                            : item.status == 16 ? this.l(item.code) 
                                : item.status == 17 ? this.l(item.code) 
                                    : item.status == 22 ? this.l(item.code) 
                                        : item.status == 7 ? this.l(item.code) 
                                            : item.code;
                    arrayList.push({
                        label: stringCode,
                        value: item.status.toString()
                    });
                }
            }
            else {
                let stringCode = item.status == 3 ? this.l(item.code) 
                    : item.status == 7 ? item.code 
                        : item.status == 13 ? item.code 
                            : item.status == 17 ? item.code 
                                : item.status == 18 || item.status == 19 ? this.l(item.code) 
                                    : item.status == 10 || item.status == 14 ? this.l(item.code) 
                                        : item.status == 11 || item.status == 15 ? this.l(item.code) 
                                            : item.status == 12 || item.status == 16 ? this.l(item.code) 
                                                : item.status == 23 || item.status == 22 ? this.l(item.code) 
                                                    : item.code;
                arrayList.push({
                    label: stringCode,
                    value: item.status.toString()
                });
            }
        });
        this.journalTypeLists = arrayList;
    }

    selected() {
        this.selectedChange.emit(this.selectedJournalType);
    }

    deselected() {
        this.selectedChange.emit(this.selectedJournalType);
    }
}

