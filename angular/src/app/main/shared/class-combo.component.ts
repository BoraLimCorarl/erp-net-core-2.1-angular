import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ClassServiceProxy, GetClassListInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'class-combo',
    template: `
        <ng-select [items]="optionLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"
                   [placeholder]="placeholder"
                   (change)="select()"
                   [loading]="loading"
                   (search)="changed($event)"
                   bindLabel="label"
                   [clearable]="false"
                   bindValue="value"
                   [(ngModel)]="selectedClass">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ClassComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    @ViewChild('classCombobox') locationComboboxElement: ElementRef;
    cacheName = "class-combo";
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectClass');
    filter: GetClassListInput;
    @Input() selectedClass: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Output() selectedClassChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    constructor(
        private _classService: ClassServiceProxy,
        private _cacheService: CacheService,
        injector: Injector
    ) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetClassListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedClass = this.selectedClass ? String(this.selectedClass) : undefined;
        //let cache = this._cacheService.getCache(this.cacheName);
        //if (!cache) {
            this.getLists();
        //} else {
        //    if (cache.data && cache.data.length == 0) {
        //        this.getLists();
        //    } else {
        //        this.optionLists = cache.data;
        //    }
        //}
    }

    select(): void {
        this.selectedClassChange.emit(this.selectedClass);
    }

    getLists(value?: string): void {

        this.loading = true;
        this.filter.filter = value;
        this._classService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.className,
                        value: this.isMultiple ? item.id : item.id.toString()
                    });
                });
                this.optionLists = arrayList;
                //this._cacheService.setCache(this.cacheName, { data: arrayList });
            });
    }
    
}

