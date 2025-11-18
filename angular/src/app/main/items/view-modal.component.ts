import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, Input
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ModalDirective } from 'ngx-bootstrap';
import { ItemServiceProxy, ItemDetailOutput } from '@shared/service-proxies/service-proxies';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import {
    NgForm
} from '@angular/forms';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'viewItemModal',
    templateUrl: './view-modal.component.html',
    styleUrls: ['./items.component.css'],
})
export class ViewItemModalComponent extends GalleryComponentBase implements OnInit{
    activeTap = 1;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('viewModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    
    isSubmitted: boolean = false;
    model: ItemDetailOutput;
    isCanCreateTax: boolean = true;
    isTrackOrderItem: boolean;
    isPurchase: boolean;
    isSale: boolean;
    loading: boolean = false;
    constructor(
        injector: Injector,
        private _itemService: ItemServiceProxy, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("Items") + this.corarlApp);
    }

    public ngOnInit() {
        this.model = new ItemDetailOutput(); 
    }

    public show(id: string) {
        this.modal.show();     
        this.active = true;
        this.loading = true;
        this._itemService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                if (result.reorderPoint > 0) {
                    this.isTrackOrderItem = true
                };
                if (result.purchaseAccountId) {
                    this.isPurchase = true;
                }
                if (result.saleAccountId) {
                    this.isSale = true;
                }
                
                this.loadImage(result.imageId);
            });
    }

    loadImage(imageId: string) {
        let image = document.getElementById('image') as HTMLImageElement;
        if (!image) return;

        if (imageId) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);
            });
        }
        else {
            image.src = this.blankItemImageUrl;
        }
    }
    
    public onShown(): void {
        //@todo
    }
    
    private close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }
    

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
    }
    
}

