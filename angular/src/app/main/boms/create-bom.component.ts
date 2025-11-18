import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { PropertyDetailOutput, BOMServiceProxy, CreateBomInput, CreateBomItemInput, GetBomItemOutput, GetItemListInputFindFilterType, GetListItemForBOMInputFilterType } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BrowseItemForBomComponent } from './browse-items/browse-item-bom.component';
@Component({
    selector: 'app-create-bom',
    templateUrl: './create-bom.component.html',
    styleUrls: ['./create-bom.component.css']
})
export class CreateBomComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreateBomInput;
    loading: boolean;
    property: PropertyDetailOutput;
    itemObj: any;  
    qty : number = 1;
    itemId: string;
    filterType: GetListItemForBOMInputFilterType = 3;
    filterTypeName: string = "Exact";

    filterTypeMainItem: GetListItemForBOMInputFilterType = 3;
    filterTypeNameMainItem: string = "Exact";

    itemList: Array<GetBomItemOutput> = new  Array<GetBomItemOutput>() ;
    @Input() isUpdate: boolean;   
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _bomService: BOMServiceProxy,
        private modalService: BsModalService,

    ) {
        super(injector);
    }
    ngOnInit() {
        this.initVariable();       
    }    
    private initVariable() {
        this.active = true;
        this.model = new CreateBomInput(); 
        this.model.bomItems = new Array<CreateBomItemInput>();
        this.model.qty = 1;   
    }
    close(form?: NgForm) {
        this.active = false;
        this.saving = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    private reset(form: NgForm) {
        form.reset();    
        this.model = new CreateBomInput();
        this.isSubmitted = false;
        this.saving = false;
        

    }
    fitlerTypeSubmit(param: number) {
        if (param == 1) {
            this.filterType = 1;
            this.filterTypeName = "Contain";
        } else if (param == 2) {
            this.filterType = 2;
            this.filterTypeName = "StartWith";
        }
        else {
            this.filterType = 3;
            this.filterTypeName = "Exact";
        }

    }
    fitlerTypeSubmitMainItem(param: number) {
        if (param == 1) {
            this.filterTypeMainItem = 1;
            this.filterTypeNameMainItem = "Contain";
        } else if (param == 2) {
            this.filterTypeMainItem = 2;
            this.filterTypeNameMainItem = "StartWith";
        }
        else {
            this.filterTypeMainItem = 3;
            this.filterTypeNameMainItem = "Exact";
        }

    }
    getSelectedItemChange(params) {
        this.itemObj = params ? (params.item ? params.item : params) : "";
    }
    deleteItem(index: number) {
        this.itemList.splice(index, 1);   
    }
    
    addItem() {
       
        if (!this.itemObj) return;
        let duplicate = this.itemList.find(s=>s.itemId == this.itemObj.obj.id);
        if(duplicate)return;
        let obj = GetBomItemOutput.fromJS({
            itemName : this.itemObj.obj.itemName,
            itemId : this.itemObj.obj.id,
            itemCode : this.itemObj.obj.itemCode,
            bomId : null,
            qty:this.qty,
        });
        this.itemList.push(obj);
        this.itemObj = null;
        this.itemId = undefined;
    }

    deleteAllItem(){
        this.itemList = [];
        this.itemObj = null;
        this.itemId = undefined;
    }
    BrowseItemItemType() {
        let modalRef = this.modalService.show(
            BrowseItemForBomComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {               
                    onlyItemType:true,
                  
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result && result.length) {            
                result.map(s => {
                    if (!s) return;
                    let duplicate = this.itemList.find(i=>i.itemId == s.id);
                    if(duplicate)return;
                    let obj = GetBomItemOutput.fromJS({
                        itemName : s.itemName,
                        itemId :  s.id,
                        itemCode : s.itemCode,
                        bomId : null,
                        qty:1,
                    });
                    this.itemList.push(obj);
                    this.itemObj = null;
                    this.itemId = undefined;
                });
            }
        });

    }

    BrowseMainItem() {
        let modalRef = this.modalService.show(
            BrowseItemForBomComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',

                initialState: {               
                    onlyItemType:false,                 
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result && result.length) {            
                result.map(s => {
                    if (!s) return;
                    this.model.itemId = s.id;                  
                });
            }
        });

    }


    private save(form, bool: boolean): void {
       this.saving = true;
        this.model.bomItems = this.itemList.map(x => {
            let result = CreateBomItemInput.fromJS({
                id: null,             
                itemId : x.itemId,
                qty : x.qty,
            });
            return result;
        });      
        this._bomService.create(this.model)
            .pipe(finalize(() => this.isSubmitted = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                    this.modalSave.emit(null);
                }
               
            });
           
            this.saving = false;
    }

    public onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;  
        if (form.valid && this.itemList.length > 0 && this.model.itemId && this.model.qty) {
            this.save(form, bool);     
        }   
           
    }
}
