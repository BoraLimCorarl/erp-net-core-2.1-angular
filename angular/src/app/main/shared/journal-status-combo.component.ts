import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CommonLookupServiceProxy, GetStatusOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';


@Component({
    selector: 'journal-status-combo',
    template: `
        <ng-select [items]="journalStatusLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"
                   bindLabel="label"
                   bindValue="value"
                   placeholder="{{l('SelectStatus')}}"
                   (change)="selected()"
                   [(ngModel)]="selectedJournal">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class JournalStatusComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;
    
    searchable: boolean = true;    
    journalStatusLists: Array<any>;
    //filter: GetAccountTypeListInput;
    @Input() selectedJournal: any;
    @Input() isMultiple: boolean = true;
    @Input() removeVoid: boolean = false;
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    cacheName = "journal-status-combo";
    constructor(
        private _commonService: CommonLookupServiceProxy,
        private _cacheService: CacheService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        this.selectedJournal = this.selectedJournal instanceof Array ? this.selectedJournal : String(this.selectedJournal);

        let cache = this._cacheService.getCache(this.cacheName);
        if (!cache) {
            this.init();
        } else {
            if (cache.data && cache.data.length == 0) {
                this.init();
            } else {
                this.setDefaultValue(cache.data);
            }
        }
    }

    private init(): void {
        this._commonService.getJournalStatus().subscribe(result => {
            this.setDefaultValue(result);
            this._cacheService.setCache(this.cacheName, { data: result });
        });
    }

    private setDefaultValue(result: Array<any>) {
        if (!result || result.length == 0) return;
        let arrayList = [];
        result.map(item => {
            if (this.removeVoid) {
                if (item.status != 3) {
                    arrayList.push({
                        label: item.code,
                        value: item.status.toString()
                    });
                }
            } else {
                arrayList.push({
                    label: item.code,
                    value: item.status.toString()
                });
            }
        });
        this.journalStatusLists = arrayList;
    }


    selected() {
        this.selectedChange.emit(this.selectedJournal);
    }

    deselected() {
        this.selectedChange.emit(this.selectedJournal);
    }
}

