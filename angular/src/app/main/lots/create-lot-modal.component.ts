import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { LotServiceProxy, CreateLotInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';


@Component({
    selector: 'createLotModal',
    templateUrl: './create-lot-modal.component.html',
    styleUrls: ['./lots.component.css']
})
export class CreateLotModalComponent extends AppComponentBase implements OnInit{
    locationId: any;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateLotInput;
    textPlaceholder: string = this.l("SelectLocation");
    constructor(
        injector: Injector,
        private _lotService: LotServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreateLotInput();
    }
    
    public show() {
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }
    locationChange(id) {
        this.model.locationId = id;
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.locationId = this.model.locationId;
        this._lotService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid && this.model.locationId) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateLotInput();
        this.isSubmitted = false;
       
    }
    
}

