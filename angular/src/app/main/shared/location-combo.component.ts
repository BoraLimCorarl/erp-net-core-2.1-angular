import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { LocationServiceProxy, GetLocationListInput, LocationSummaryOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CacheService } from './cache.service';
import { Subject } from 'rxjs';
import { distinctUntilChanged, debounceTime, finalize } from 'rxjs/operators';


@Component({
    selector: 'location-combo',
    template: `
        <ng-select [items]="itemLists"
                    [ngClass]="{'select-error': isValidate}"
                    [disabled]="isDisabled"
                    [placeholder]="placeholder"
                    [clearable]="clearable"    
                    [multiple]="isMultiSelect"
                    [loading]="loading"
                    (search)="changed($event)"
                    bindLabel="label"
                    bindValue="value"
                    (change)="select($event)"
                    [(ngModel)]="selectedLocation">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class LocationComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('locationCombobox') locationComboboxElement: ElementRef;
    modelChanged: Subject<string> = new Subject<string>();
    @Input() clearable: boolean = false;
    searchable: boolean = true;
    itemLists: Array<any>;
    @Input() placeholder: string = this.l('SelectLocation');
    filter: GetLocationListInput;
    @Input() isExcept: boolean;
    @Input() locationData: LocationCustomDto[] = [];
    @Input() selectedLocation: any;
    @Input() isActive: boolean = true;
    @Input() isDisabled: boolean;
    @Input() isValidate: boolean = false;
    @Output() selectedLocationChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedLocationObjChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
    cacheName = "location-combo";
    loading: boolean;
    constructor(
        private _locationService: LocationServiceProxy,
        injector: Injector)
    {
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
        this.filter = new GetLocationListInput();
        this.filter.isExcept = this.isExcept;
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedLocation = this.selectedLocation instanceof Array ? this.selectedLocation.map(Number) : (this.selectedLocation != null || this.selectedLocation != undefined) && this.selectedLocation ? Number(this.selectedLocation) : undefined;
        //let cache = this._cacheService.getCache(this.cacheName);
        //if (!cache) {
            this.getLists();
        //} else {
        //    if (cache.data && cache.data.length == 0) {
        //        this.getLists();
        //    } else {
        //        this.itemLists = cache.data;
        //    }
        //}
    }

    select(params): void {
        this.selectedLocationChange.emit(this.selectedLocation);
        if (!this.isMultiSelect) this.selectedLocationObjChange.emit(params);
    }

    getLists(value?: string): void {
        this.filter.filter = value;
        this.filter.isActive = this.isActive;
        this.loading = true;
        this._locationService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                
                result.items.map(item => {
                    arrayList.push({
                        label: item.locationName,
                        value: item.id
                    });
                });
                var list = this.mergeArrayNoneDuplicate(arrayList, this.locationData, "value", "value");
                this.itemLists = list;
                //this._cacheService.setCache(this.cacheName, { data: arrayList });
            });
    }

    public addLocation(location: LocationCustomDto[]) {
        if (location && location.length > 0) {
            var list = this.mergeArrayNoneDuplicate(this.itemLists, location, "value", "value");
            this.itemLists = list;
        }
    }
    
}

export class LocationCustomDto {
    label: string;
    value: number;

    constructor(data?: LocationCustomDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

}

