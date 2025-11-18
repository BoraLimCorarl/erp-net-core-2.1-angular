import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnChanges, SimpleChanges, SimpleChange
} from '@angular/core';
import { LotServiceProxy, FindLotInput, LotSessionOutput, LotDetailOutput, LocationSummaryOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';

@Component({
    selector: 'lot-combo',
    template: `
<ng-select [items]="optionLists"
            bindLabel="label"
            [multiple]="isMultiple"
            bindValue="value"
            [(ngModel)]="selectedLot"
            [ngClass]="{'select-error': isValidate}"
            [placeholder]="placeholder"
            [disabled]="isDisabled"
            (change)="selectChange($event)"
            [loading]="loading"
            (search)="changed($event)"   
            [virtualScroll]="true"
            (scrollToEnd)="onScrollToEnd()">
           <ng-template ng-option-tmp
                let-item="item"
                let-index="index">
                <div [title]="item?.label">{{item.label}}</div>
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class LotComboComponent extends AppComponentBase implements OnInit, OnChanges {
    
    @Input() locations: Array<number>;
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('SelectLot');
    filter: FindLotInput;
    @Input() selectedLot: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() isExcept: boolean = false;
    @Input() isDisabled: boolean = false;
    @Output() selectedLotChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() lotChange: EventEmitter<any> = new EventEmitter<any>();

    modelChanged: Subject<string> = new Subject<string>();
    totalCount: number;
    ltotalCount: number;
    loading: boolean;
    lskip = 0; 
    ltake = 30;
    constructor(
        private _lotService: LotServiceProxy,
        injector: Injector) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLotOnChange(res));
    }

    ngOnChanges(changes: SimpleChanges) {
        this.filter = new FindLotInput();
        //console.log(changes);
        const location: SimpleChange = changes.locations;
        if (location && (location.currentValue != location.previousValue)) {
            this.locations = location.currentValue;
            this.optionLists = [];
            this.lskip = 0;
            this.getLists();
        }

    }
    ngOnInit(): void {
        this.selectedLot = this.selectedLot instanceof Array ? this.selectedLot.map(Number) : (this.selectedLot != null || this.selectedLot != undefined) && this.selectedLot ? Number(this.selectedLot) : undefined;
        //this.selectedLot = this.selectedLot ? String(this.selectedLot) : undefined;
        this.getLists();
    }

    selectChange(option?: any): void {
        this.selectedLotChange.emit(this.selectedLot);
        this.lotChange.emit(option.obj);
        if(this.selectedLot){
            let checkLotInSession = this.appSession.lots.find(s=>s.id == this.selectedLot);         
            if(!checkLotInSession){
                if(option && option.obj != undefined){
                    var obj = LotSessionOutput.fromJS( {
                        id  : option.obj.id,
                        isActive : option.obj.isActive,
                        locationId : option.obj.locationId, 
                        lotName: option.obj.lotName,
                        locationName: option.obj.location.locationName,
                      });
                  this.appSession.lots.push(obj);           
                }                      
            }
        } 
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    onScrollToEnd() {
        //console.log('fetch');
        if (this.optionLists.length < this.ltotalCount) {
            this.fetchMore();
        }
    }
    private fetchMore() {
        this.lskip = this.optionLists.length;
        this.getLists();
    }
   
    // private getLists(value?: string): void {  
    //     this.loading = true;   
    //         let arrayList = [];
    //         if(this.locations != null && this.locations.length > 0){                                                                                 
    //             this.appSession.lots              
    //             .filter(s => this.locations.length > 0 && this.locations.find(l => l == s.locationId))
    //             .slice(this.lskip, this.lskip + this.ltake)
    //             .map(item => {
    //                 arrayList.push({
    //                     label: item.lotName,
    //                     value: item.id,
    //                     obj: item
    //                 });
    //             });                                                   
    //         }
    //          else
    //          {
    //             this.appSession.lots        
    //             .slice(this.lskip, this.lskip + this.maxResultCount)            
    //             .map(item => {
    //                 arrayList.push({
    //                     label: item.lotName,
    //                     value: item.id,
    //                     obj: item
    //                 });
    //             });
    //         }  
    //         if(this.selectedLot){
    //             if(this.selectedLot.length > 1){
    //                 for(let i of this.selectedLot){
    //                     let obj =  this.appSession.lots.find(s=>s.id == Number(i));
    //                     arrayList.push({
    //                         label: obj.lotName,
    //                         value: obj.id,
    //                         obj: obj
    //                     });
    //                 }                          
    //             }
    //             else{
    //                 let obj =  this.appSession.lots.find(s=>s.id == this.selectedLot);
    //                 if(obj){
    //                     arrayList.push({
    //                         label: obj.lotName,
    //                         value: obj.id,
    //                         obj: obj
    //                     });   
    //                 }                  
    //             }             
    //         } 
    //          this.ltotalCount =  this.appSession.lots != undefined && this.locations && this.locations.length > 0  ? this.appSession.lots.filter(s => this.locations.length > 0 && this.locations.find(l => l == s.locationId)).length : this.appSession.lots.length;
    //          var list = this.mergeArrayNoneDuplicate(this.optionLists, arrayList, "value", "value");
    //          this.optionLists = list;
    //          this.loading = false;
    // }


    private getLists(value?: string): void {  
        this.loading = true;   
        let arrayList = [];
    
        // If there are locations, filter lots based on location and paginate
        if (this.locations && this.locations.length > 0) {                                                                                 
            arrayList = this.appSession.lots
                .filter(s => this.locations.length > 0 && this.locations.find(l => l == s.locationId))
                .slice(this.lskip, this.lskip + this.ltake)
                .map(item => ({
                    label: item.lotName,
                    value: item.id,
                    obj: LotDetailOutput.fromJS({
                        id: item.id,
                        lotName: item.lotName,
                        locationId: item.locationId,
                        isActive: item.isActive,
                        location: LocationSummaryOutput.fromJS({
                            id: item.locationId,
                            locationName: item.locationName
                        })
                    })
                }));                                                    
        } else {
            // No locations provided, paginate all lots
            arrayList = this.appSession.lots        
                .slice(this.lskip, this.lskip + this.maxResultCount)            
                .map(item => ({
                    label: item.lotName,
                    value: item.id,
                    obj: LotDetailOutput.fromJS({
                        id: item.id,
                        lotName: item.lotName,
                        locationId: item.locationId,
                        isActive: item.isActive,
                        location: LocationSummaryOutput.fromJS({
                            id: item.locationId,
                            locationName: item.locationName
                        })
                    })
                }));
        }
    
        // Process selectedLot if available
        if (this.selectedLot) {
            const selectedItems = Array.isArray(this.selectedLot) ? this.selectedLot : [this.selectedLot];
            
            selectedItems.forEach(id => {
                const obj = this.appSession.lots.find(s => s.id === Number(id));
                if (obj) {
                    arrayList.push({
                        label: obj.lotName,
                        value: obj.id,
                        obj: LotDetailOutput.fromJS({
                            id: obj.id,
                            lotName: obj.lotName,
                            locationId: obj.locationId,
                            isActive: obj.isActive,
                            location: LocationSummaryOutput.fromJS({
                                id: obj.locationId,
                                locationName: obj.locationName
                            })
                        })
                    });
                } else {
                    console.warn(`Lot with ID ${id} not found in appSession.lots.`);
                }
            });
        }
    
        // Update total count based on location filter
        this.ltotalCount = (this.locations && this.locations.length > 0) 
            ? this.appSession.lots.filter(s => this.locations.length > 0 && this.locations.find(l => l == s.locationId)).length
            : this.appSession.lots.length;
    
        // Merge arrayList with optionLists, avoiding duplicates based on "value"
        this.optionLists = this.mergeArrayNoneDuplicate(this.optionLists, arrayList, "value", "value");
        this.loading = false;
    }
    

    private getLotOnChange(value?: string): void {
        this.loading = true;
        this.filter.maxResultCount = this.maxResultCount;
        this.filter.filter = value;
        this.filter.locations = this.locations;
        this.filter.selectedValues = this.selectedLot instanceof Array ? this.selectedLot : this.selectedLot ? [this.selectedLot] : [];
        this.filter.isExcept = this.isExcept;
        this._lotService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                this.totalCount = result.totalCount;
                result.items.map(item => {
                    arrayList.push({
                        label: item.lotName,
                        value: item.id,
                        obj: item
                    });               
                });
                var list = this.mergeArrayNoneDuplicate(this.optionLists, arrayList, "value", "value");
                this.optionLists = list;
            });          
    }


}
