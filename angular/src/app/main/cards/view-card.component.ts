import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { CardServiceProxy, GetListCardOutput } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
@Component({
    selector: 'app-view-card',
    templateUrl: './view-card.component.html',
    styleUrls: ['./view-card.component.css']
})
export class ViewCardComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    autoItemCode = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetListCardOutput;
    loading: boolean;
    id?: string;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _cardService: CardServiceProxy,

    ) {
        super(injector);
    }
    ngOnInit() {
        this.initVariable();

    }
   
    private initVariable() {
        this.active = true;
        this.model = new GetListCardOutput();     
        if (this.id != null) {
            this.getDetail();
        }
    }
    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        form.reset();
    }
    getDetail() {
        if (this.id != null) {
            this._cardService.getDetail(this.id).subscribe((result) => {
                this.model = result;                        
                this.loading = false;
            });
        }
    }
}
