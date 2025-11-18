import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input, AfterViewInit } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { PropertyDetailOutput, BOMServiceProxy, CreateBomInput, CreateBomItemInput, GetBomItemOutput, GetBomOutput, UpdateBomInput, GetListItemForBOMInputFilterType } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BrowseItemForBomComponent } from './browse-items/browse-item-bom.component';
@Component({
    selector: 'app-update-bom',
    templateUrl: './update-bom.component.html',
    styleUrls: ['./create-bom.component.css']
})
export class UpdateBomComponent extends GalleryComponentBase implements OnInit ,AfterViewInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetBomOutput;
    modelEdit : UpdateBomInput= new UpdateBomInput();
    loading: boolean;
    itemObj: any;  
    qty : number = 1;
    filterTypeMainItem: GetListItemForBOMInputFilterType = 3;
    filterTypeNameMainItem: string = "Exact";
    filterType: GetListItemForBOMInputFilterType = 3;
    filterTypeName: string = "Exact";
    itemList: Array<GetBomItemOutput> = new  Array<GetBomItemOutput>() ;
    id?: string;
    itemId: string;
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
    ngAfterViewInit(): void {  
        this.getDetail();        
    }
    ngOnInit() {
        this.initVariable(); 
      
    }    
    private initVariable() {
        this.active = true;
        this.model = new GetBomOutput(); 
        this.model.bomItems = new Array<GetBomItemOutput>();
        this.modelEdit = new UpdateBomInput(); 
        this.modelEdit.bomItems = new Array<CreateBomInput>();
        this.model.qty = 1;   
       
    }
    private getSelectItem() {
        //@todo
    }
    private getDetail() {   
        this.loading = true;
        this._bomService.getDetail(this.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;  
            this.model.itemId = x.itemId;
            this.model.itemCode =x.itemName,
            this.model.itemCode = x.itemCode;
            this.itemList = x.bomItems;       
        });
    }
    close(form?: NgForm) {
        this.active = false;
        this.saving = false;
        this.bsModalRef.hide();
        this.reset(form);
    }
    private reset(form: NgForm) {
        form.reset();    
        this.model = new GetBomOutput();
        this.isSubmitted = false;
        this.saving = false;
        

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

    private save(form, bool: boolean): void {
       this.saving = true;
       this.modelEdit.id = this.model.id;
       this.modelEdit.description = this.model.description;
       this.modelEdit.isActive = this.model.isActive;
       this.modelEdit.isDefault = this.model.isDefault;
       this.modelEdit.itemId = this.model.itemId;
       this.modelEdit.name = this.model.name,
       this.modelEdit.qty = this.model.qty;
       this.modelEdit.bomItems = new Array<CreateBomItemInput>();
        this.modelEdit.bomItems = this.itemList.map(x => {
            let result = CreateBomItemInput.fromJS({
                id: x.id,             
                itemId : x.itemId,
                qty : x.qty,
            });
            return result;
        });      
        this._bomService.update(this.modelEdit)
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
